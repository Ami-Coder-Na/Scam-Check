<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EvidenceFile;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EvidenceController extends Controller
{
    public function show(Request $request, int $id): StreamedResponse
    {
        $evidence = EvidenceFile::with('report')->findOrFail($id);
        $user = auth('sanctum')->user();
        if (!$user && ($token = $request->query('token'))) {
            $user = PersonalAccessToken::findToken($token)?->tokenable;
        }

        $isAuthorized = false;
        if ($evidence->is_public_approved && $evidence->scan_status === 'clean' && $evidence->report?->is_public) {
            $isAuthorized = true;
        } elseif ($user && ($user->isStaff() || $evidence->report?->user_id === $user->id)) {
            $isAuthorized = true;
        }

        if (!$isAuthorized) {
            abort(403, 'You are not authorized to access this evidence file.');
        }

        if (!Storage::disk($evidence->disk)->exists($evidence->stored_path)) {
            abort(404, 'Evidence file not found.');
        }

        if ($user && $user->isStaff()) {
            AuditLogger::log('evidence.viewed', $evidence, null, ['report_id' => $evidence->report_id], $user->id, $request);
        }

        return Storage::disk($evidence->disk)->response($evidence->stored_path, $evidence->original_name, [
            'Content-Type' => $evidence->mime_type,
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
