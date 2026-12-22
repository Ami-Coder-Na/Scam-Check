<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\DisputeRequest;
use App\Models\Report;
use App\Models\Role;
use App\Models\User;
use App\Models\WebsiteSetting;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function overview(): JsonResponse
    {
        $total = Report::count();
        $approved = Report::where('is_public', true)->count();

        $stats = [
            'total_reports' => $total,
            'pending_reports' => Report::where('status', Report::STATUS_PENDING_REVIEW)->count(),
            'approved_public_reports' => $approved,
            'rejected_reports' => Report::where('status', Report::STATUS_REJECTED)->count(),
            'under_investigation' => Report::where('status', Report::STATUS_UNDER_REVIEW)->count(),
            'disputed_reports' => Report::where('status', Report::STATUS_DISPUTED)->count(),
            'total_registered_users' => User::count(),
            'reports_today' => Report::whereDate('created_at', today())->count(),
            'pending_disputes' => DisputeRequest::where('status', 'pending')->count(),
            'approval_rate' => $total > 0 ? round(($approved / $total) * 100, 1) : 0,
        ];

        $byCategory = Category::withCount('reports')
            ->orderByDesc('reports_count')
            ->limit(8)
            ->get(['id', 'name_en', 'name_bn']);

        $byDistrict = Report::select('district', DB::raw('count(*) as total'))
            ->whereNotNull('district')
            ->groupBy('district')
            ->orderByDesc('total')
            ->limit(8)
            ->get();

        $recentActivities = AuditLog::with('user:id,name,email')
            ->latest('created_at')
            ->limit(15)
            ->get();

        return response()->json([
            'stats' => $stats,
            'by_category' => $byCategory,
            'by_district' => $byDistrict,
            'recent_activities' => $recentActivities,
        ]);
    }

    public function users(Request $request): JsonResponse
    {
        $query = User::with('roles:id,name,display_name_en,display_name_bn');
        if ($search = $request->query('q')) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
        }

        return response()->json([
            'users' => $query->latest()->paginate(20),
            'roles' => Role::all(),
        ]);
    }

    public function toggleUserStatus(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot suspend your own account.'], 422);
        }

        $user->update(['is_active' => !$user->is_active]);
        AuditLogger::log('user.status_toggled', $user, null, ['is_active' => $user->is_active], $request->user()->id, $request);

        return response()->json(['user' => $user]);
    }

    public function assignRole(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isSuperAdmin()) {
            return response()->json(['message' => 'Only Super Admin can change roles.'], 403);
        }

        $validated = $request->validate(['role_id' => ['required', 'integer', 'exists:roles,id']]);
        $user = User::findOrFail($id);
        $user->roles()->sync([$validated['role_id'] => ['assigned_by' => $request->user()->id]]);

        AuditLogger::log('user.role_assigned', $user, null, $validated, $request->user()->id, $request);

        return response()->json(['user' => $user->load('roles')]);
    }

    public function auditLogs(): JsonResponse
    {
        return response()->json([
            'logs' => AuditLog::with('user:id,name,email')->latest('created_at')->paginate(30),
        ]);
    }

    public function settings(): JsonResponse
    {
        return response()->json(['settings' => WebsiteSetting::all()]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.key' => ['required', 'string', 'max:100'],
            'settings.*.value' => ['nullable', 'string'],
        ]);

        foreach ($validated['settings'] as $item) {
            WebsiteSetting::updateOrCreate(['key' => $item['key']], ['value' => $item['value']]);
        }

        AuditLogger::log('settings.updated', null, null, $validated['settings'], $request->user()->id, $request);

        return response()->json(['message' => 'Settings updated.']);
    }
}
