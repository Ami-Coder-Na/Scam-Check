<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\ImageOptimizerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'min:2', 'max:120'],
            'email' => ['nullable', 'email:rfc', 'max:160', 'unique:users,email'],
            'phone' => ['required', 'string', 'min:10', 'max:20', 'unique:users,phone'],
            'locale' => ['nullable', 'in:bn,en'],
            'password' => ['required', 'confirmed', Password::min(6)],
        ]);

        $digits = preg_replace('/\D+/', '', $validated['phone']);
        $user = User::create([
            'name' => $validated['name'] ?? ('User '.substr($digits, -4)),
            'email' => isset($validated['email']) ? strtolower($validated['email']) : ($digits.'@phone.scamcheckbd.org'),
            'phone' => $validated['phone'],
            'locale' => $validated['locale'] ?? 'bn',
            'password' => $validated['password'],
            'is_active' => true,
        ]);

        $userRole = Role::where('name', 'user')->first();
        if ($userRole) {
            $user->roles()->attach($userRole->id);
        }

        $token = $user->createToken('auth_token')->plainTextToken;
        AuditLogger::log('user.registered', $user, null, ['email' => $user->email], $user->id, $request);

        return response()->json([
            'user' => $this->formatUser($user->load('roles')),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required_without:email', 'string'],
            'email' => ['required_without:identifier', 'string'],
            'password' => ['required', 'string'],
        ]);

        $id = trim((string) ($validated['identifier'] ?? $validated['email'] ?? ''));
        $throttleKey = 'login:'.$request->ip().':'.strtolower($id);

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return response()->json([
                'message' => "Too many failed login attempts. Please try again in {$seconds} seconds.",
            ], 429);
        }

        $user = filter_var($id, FILTER_VALIDATE_EMAIL)
            ? User::where('email', strtolower($id))->first()
            : User::where('name', $id)->orWhere('phone', $id)->orWhere('phone', '+88'.$id)->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            RateLimiter::hit($throttleKey, 900);
            AuditLogger::log('user.login_failed', null, null, ['identifier' => $id], null, $request);
            return response()->json(['message' => 'Invalid credentials.'], 422);
        }

        RateLimiter::clear($throttleKey);

        if (!$user->is_active) {
            return response()->json(['message' => 'Your account has been suspended. Please contact support.'], 403);
        }

        $user->update(['last_login_at' => now()]);
        $token = $user->createToken('auth_token')->plainTextToken;
        AuditLogger::log('user.logged_in', $user, null, null, $user->id, $request);

        return response()->json([
            'user' => $this->formatUser($user->load('roles')),
            'token' => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $user?->currentAccessToken()?->delete();
        AuditLogger::log('user.logged_out', $user, null, null, $user?->id, $request);

        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->formatUser($request->user()->load('roles')),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['nullable', 'string', 'max:20'],
            'locale' => ['required', 'in:bn,en'],
        ]);

        $user->update($validated);
        return response()->json(['user' => $this->formatUser($user->load('roles'))]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', Password::min(6)],
        ]);

        $user = $request->user();
        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }

        $user->update(['password' => $validated['password']]);
        AuditLogger::log('user.password_changed', $user, null, null, $user->id, $request);

        return response()->json(['message' => 'Password updated successfully.']);
    }

    public function uploadAvatar(Request $request, ImageOptimizerService $optimizer): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $user = $request->user();
        $file = $request->file('avatar');
        $path = Storage::disk('public')->putFileAs(
            'avatars',
            $file,
            'user-'.$user->id.'-'.Str::random(6).'.'.$file->extension()
        );

        if ($path) {
            $abs = Storage::disk('public')->path($path);
            $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($abs);
            if (is_string($mime) && str_starts_with($mime, 'image/')) {
                $optimizer->optimize($abs, $mime);
            }
            $user->update(['avatar_url' => '/storage/'.$path]);
        }

        return response()->json(['user' => $this->formatUser($user->load('roles'))]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'locale' => $user->locale,
            'avatar_url' => $user->avatar_url,
            'is_active' => $user->is_active,
            'roles' => $user->roles->pluck('name')->values(),
            'is_staff' => $user->isStaff(),
            'is_admin' => $user->isAdmin(),
            'is_super_admin' => $user->isSuperAdmin(),
        ];
    }
}
