<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppealRequest;
use App\Models\CorrectionRequest;
use App\Models\DisputeRequest;
use App\Models\Report;
use App\Models\ReportResponse;
use App\Services\AuditLogger;
use App\Services\ImageOptimizerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DisputeAppealController extends Controller
{
    public function submitResponse(Request $request, int $reportId): JsonResponse
    {
        $report = Report::published()->findOrFail($reportId);
        $validated = $request->validate([
            'respondent_name' => ['required', 'string', 'min:2', 'max:120'],
            'respondent_email' => ['required', 'email', 'max:160'],
            'respondent_role' => ['required', 'in:reported_party,representative'],
            'response_text' => ['required', 'string', 'min:20', 'max:3000'],
        ]);

        $resp = ReportResponse::create([
            'report_id' => $report->id,
            ...$validated,
            'status' => 'pending',
        ]);

        AuditLogger::log('report.response_submitted', $resp, null, ['report_id' => $report->id], auth('sanctum')->id(), $request);

        return response()->json([
            'message' => 'Your official response has been submitted for moderator review.',
            'response_id' => $resp->id,
        ], 201);
    }

    public function submitDispute(Request $request, int $reportId): JsonResponse
    {
        $report = Report::published()->findOrFail($reportId);
        $validated = $request->validate([
            'claimant_name' => ['required', 'string', 'min:2', 'max:120'],
            'claimant_email' => ['required', 'email', 'max:160'],
            'claimant_phone' => ['nullable', 'string', 'max:30'],
            'relationship' => ['required', 'string', 'max:80'],
            'reason' => ['required', 'string', 'max:255'],
            'details' => ['required', 'string', 'min:20', 'max:4000'],
            'counter_evidence' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $path = null;
        if ($request->hasFile('counter_evidence')) {
            $file = $request->file('counter_evidence');
            $path = Storage::disk('private')->putFileAs(
                'disputes/'.now()->format('Y/m'),
                $file,
                Str::uuid()->toString().'.'.$file->extension()
            );
            if ($path) {
                $abs = Storage::disk('private')->path($path);
                $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($abs);
                if (is_string($mime) && str_starts_with($mime, 'image/')) {
                    (new ImageOptimizerService())->optimize($abs, $mime);
                }
            }
        }

        $dispute = DisputeRequest::create([
            'report_id' => $report->id,
            'user_id' => auth('sanctum')->id(),
            'claimant_name' => $validated['claimant_name'],
            'claimant_email' => $validated['claimant_email'],
            'claimant_phone' => $validated['claimant_phone'] ?? null,
            'relationship' => $validated['relationship'],
            'reason' => $validated['reason'],
            'details' => $validated['details'],
            'counter_evidence_path' => $path,
            'status' => 'pending',
        ]);

        AuditLogger::log('dispute.submitted', $dispute, null, ['report_id' => $report->id], auth('sanctum')->id(), $request);

        return response()->json([
            'message' => 'Dispute request submitted. An independent moderator will review your evidence.',
            'dispute_id' => $dispute->id,
        ], 201);
    }

    public function submitCorrection(Request $request, int $reportId): JsonResponse
    {
        $report = Report::findOrFail($reportId);
        $validated = $request->validate([
            'requester_email' => ['required', 'email', 'max:160'],
            'field_name' => ['required', 'string', 'max:80'],
            'current_value' => ['nullable', 'string', 'max:1000'],
            'proposed_value' => ['required', 'string', 'max:1000'],
            'reason' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $correction = CorrectionRequest::create([
            'report_id' => $report->id,
            'user_id' => auth('sanctum')->id(),
            ...$validated,
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Correction request submitted.',
            'correction_id' => $correction->id,
        ], 201);
    }

    public function submitAppeal(Request $request, int $reportId): JsonResponse
    {
        $report = Report::findOrFail($reportId);
        $validated = $request->validate([
            'appellant_email' => ['required', 'email', 'max:160'],
            'appeal_type' => ['required', 'in:moderation_decision,takedown,reinstatement'],
            'reason' => ['required', 'string', 'min:15', 'max:3000'],
        ]);

        $appeal = AppealRequest::create([
            'report_id' => $report->id,
            'user_id' => auth('sanctum')->id(),
            ...$validated,
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Appeal submitted for review.',
            'appeal_id' => $appeal->id,
        ], 201);
    }
}
