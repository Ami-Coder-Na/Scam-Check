<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AbuseReport;
use App\Models\AppealRequest;
use App\Models\CorrectionRequest;
use App\Models\DisputeRequest;
use App\Models\Report;
use App\Models\ReportComment;
use App\Models\ReportResponse;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDisputeController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'disputes' => DisputeRequest::with('report:id,tracking_id,title,slug')->latest()->limit(30)->get(),
            'appeals' => AppealRequest::with('report:id,tracking_id,title,slug')->latest()->limit(30)->get(),
            'corrections' => CorrectionRequest::with('report:id,tracking_id,title,slug')->latest()->limit(30)->get(),
            'responses' => ReportResponse::with('report:id,tracking_id,title,slug')->latest()->limit(30)->get(),
            'pending_comments' => ReportComment::with(['report:id,tracking_id,title', 'user:id,name'])->where('status', 'pending')->latest()->limit(30)->get(),
            'abuse_reports' => AbuseReport::with('report:id,tracking_id,title')->where('status', 'pending')->latest()->limit(30)->get(),
        ]);
    }

    public function resolveDispute(Request $request, int $id): JsonResponse
    {
        $dispute = DisputeRequest::with('report')->findOrFail($id);
        $validated = $request->validate([
            'status' => ['required', 'in:under_review,accepted,rejected'],
            'resolution_note' => ['nullable', 'string', 'max:2000'],
            'mark_report_disputed' => ['boolean'],
        ]);

        $dispute->update([
            'status' => $validated['status'],
            'resolution_note' => $validated['resolution_note'] ?? null,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        if (!empty($validated['mark_report_disputed']) && $dispute->report) {
            $dispute->report->update(['status' => Report::STATUS_DISPUTED]);
        }

        AuditLogger::log('dispute.resolved', $dispute, null, $validated, $request->user()->id, $request);
        return response()->json(['dispute' => $dispute]);
    }

    public function moderateComment(Request $request, int $id): JsonResponse
    {
        $comment = ReportComment::with('report')->findOrFail($id);
        $validated = $request->validate(['status' => ['required', 'in:approved,rejected,removed']]);

        $comment->update(['status' => $validated['status'], 'moderated_by' => $request->user()->id]);
        if ($validated['status'] === 'approved' && $comment->report) {
            $comment->report->increment('comments_count');
        }

        return response()->json(['comment' => $comment]);
    }

    public function moderateResponse(Request $request, int $id): JsonResponse
    {
        $response = ReportResponse::findOrFail($id);
        $validated = $request->validate(['status' => ['required', 'in:approved,rejected']]);

        $response->update(['status' => $validated['status'], 'reviewed_by' => $request->user()->id]);
        return response()->json(['response' => $response]);
    }
}
