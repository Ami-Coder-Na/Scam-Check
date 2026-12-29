<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Entity;
use App\Models\EvidenceFile;
use App\Models\ModerationAction;
use App\Models\ModerationNote;
use App\Models\Report;
use App\Models\ReportStatusHistory;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Report::with(['category:id,name_en,name_bn', 'entity:id,entity_uid,name']);

        if ($status = $request->query('status')) {
            if ($status === 'approved') {
                $query->where('is_public', true);
            } else {
                $query->where('status', $status);
            }
        }

        if ($q = $request->query('q')) {
            $query->where(fn ($sub) => $sub->where('tracking_id', 'like', "%{$q}%")
                ->orWhere('entity_name', 'like', "%{$q}%")
                ->orWhere('title', 'like', "%{$q}%")
                ->orWhere('phone_number', 'like', "%{$q}%"));
        }

        return response()->json([
            'reports' => $query->latest()->paginate(20),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $report = Report::with([
            'category',
            'subcategory',
            'entity',
            'user:id,name,email',
            'evidenceFiles',
            'moderationNotes.moderator:id,name',
            'moderationActions.moderator:id,name',
            'statusHistory.actor:id,name',
            'disputes',
            'responses',
        ])->findOrFail($id);

        return response()->json(['report' => $report]);
    }

    public function moderate(Request $request, int $id): JsonResponse
    {
        $report = Report::findOrFail($id);
        $validated = $request->validate([
            'decision' => ['required', 'in:approve_community,approve_reviewed,under_review,request_evidence,disputed,inconclusive,resolved,reject,remove'],
            'note' => ['nullable', 'string', 'max:2000'],
            'admin_review_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $oldStatus = $report->status;
        $moderator = $request->user();

        $statusMap = [
            'approve_community' => [Report::STATUS_COMMUNITY_REPORTED, true],
            'approve_reviewed' => [Report::STATUS_REVIEWED_EVIDENCE_AVAILABLE, true],
            'under_review' => [Report::STATUS_UNDER_REVIEW, true],
            'request_evidence' => [Report::STATUS_EVIDENCE_REQUESTED, false],
            'disputed' => [Report::STATUS_DISPUTED, true],
            'inconclusive' => [Report::STATUS_INCONCLUSIVE, true],
            'resolved' => [Report::STATUS_RESOLVED, true],
            'reject' => [Report::STATUS_REJECTED, false],
            'remove' => [Report::STATUS_REMOVED, false],
        ];

        [$newStatus, $isPublic] = $statusMap[$validated['decision']];

        $report->update([
            'status' => $newStatus,
            'is_public' => $isPublic,
            'admin_review_note' => $validated['admin_review_note'] ?? $report->admin_review_note,
            'rejection_reason' => in_array($validated['decision'], ['reject', 'remove'], true) ? ($validated['note'] ?? null) : $report->rejection_reason,
            'published_at' => $isPublic && !$report->published_at ? now() : $report->published_at,
            'reviewed_at' => now(),
            'reviewed_by' => $moderator->id,
        ]);

        ReportStatusHistory::create([
            'report_id' => $report->id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'changed_by' => $moderator->id,
            'reason' => $validated['note'] ?? 'Moderated by staff',
            'created_at' => now(),
        ]);

        ModerationAction::create([
            'report_id' => $report->id,
            'moderator_id' => $moderator->id,
            'action' => $validated['decision'],
            'details' => ['old_status' => $oldStatus, 'new_status' => $newStatus, 'note' => $validated['note'] ?? null],
            'created_at' => now(),
        ]);

        if ($report->user_id) {
            NotificationService::notifyUser(
                $report->user_id,
                'report_status_changed',
                'Report Status Updated: '.$report->tracking_id,
                'রিপোর্টের অবস্থা আপডেট হয়েছে: '.$report->tracking_id,
                "Your report status is now: {$newStatus}.",
                "আপনার রিপোর্টের বর্তমান অবস্থা: {$newStatus}।",
                '/track/'.$report->tracking_id
            );
        }

        AuditLogger::log('report.moderated', $report, ['status' => $oldStatus], ['status' => $newStatus], $moderator->id, $request);

        return response()->json(['report' => $report->fresh()]);
    }

    public function updatePublicFields(Request $request, int $id): JsonResponse
    {
        $report = Report::findOrFail($id);
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'string', 'max:5000'],
            'entity_name' => ['sometimes', 'string', 'max:200'],
            'admin_review_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $old = $report->only(array_keys($validated));
        $report->update($validated);
        AuditLogger::log('report.edited_by_admin', $report, $old, $validated, $request->user()->id, $request);

        return response()->json(['report' => $report]);
    }

    public function addNote(Request $request, int $id): JsonResponse
    {
        $report = Report::findOrFail($id);
        $validated = $request->validate([
            'note' => ['required', 'string', 'max:2000'],
            'is_internal' => ['boolean'],
        ]);

        $note = ModerationNote::create([
            'report_id' => $report->id,
            'moderator_id' => $request->user()->id,
            'note' => $validated['note'],
            'is_internal' => $validated['is_internal'] ?? true,
        ]);

        return response()->json(['note' => $note->load('moderator:id,name')], 201);
    }

    public function toggleEvidencePublic(Request $request, int $evidenceId): JsonResponse
    {
        $evidence = EvidenceFile::findOrFail($evidenceId);
        $evidence->update([
            'is_public_approved' => !$evidence->is_public_approved,
            'is_redacted' => (bool) $request->input('is_redacted', $evidence->is_redacted),
        ]);

        AuditLogger::log('evidence.visibility_toggled', $evidence, null, ['is_public_approved' => $evidence->is_public_approved], $request->user()->id, $request);

        return response()->json(['evidence' => $evidence]);
    }

    public function linkEntity(Request $request, int $id): JsonResponse
    {
        $report = Report::findOrFail($id);
        $validated = $request->validate([
            'entity_id' => ['nullable', 'integer', 'exists:entities,id'],
            'create_new' => ['nullable', 'boolean'],
            'entity_type' => ['nullable', 'string', 'max:50'],
        ]);

        if (!empty($validated['create_new'])) {
            $next = (Entity::withTrashed()->max('id') ?? 0) + 1;
            $entity = Entity::create([
                'entity_uid' => sprintf('ENT-BD-%04d', $next),
                'name' => $report->entity_name,
                'entity_type' => $validated['entity_type'] ?? $report->scam_type,
                'primary_identifier' => $report->phone_number ?? $report->normalized_domain ?? $report->entity_name,
                'normalized_identifier' => $report->normalized_phone ?? $report->normalized_domain ?? Str::slug($report->entity_name),
                'website_url' => $report->website_url,
                'facebook_url' => $report->facebook_url,
                'phone_number' => $report->phone_number,
                'public_status' => $report->status,
                'submitted_reports_count' => 1,
                'reviewed_reports_count' => $report->is_public ? 1 : 0,
                'first_reported_at' => $report->created_at,
                'last_reported_at' => $report->created_at,
            ]);
        } else {
            $entity = Entity::findOrFail($validated['entity_id']);
            $entity->increment('submitted_reports_count');
            if ($report->is_public) {
                $entity->increment('reviewed_reports_count');
            }
            $entity->update(['last_reported_at' => now()]);
        }

        $report->update(['entity_id' => $entity->id]);
        $report->entities()->syncWithoutDetaching([$entity->id => ['linked_by' => $request->user()->id]]);

        return response()->json(['entity' => $entity, 'report' => $report]);
    }

    public function bulkModerate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:reports,id'],
            'action' => ['required', 'in:approve,reject'],
        ]);

        $isApprove = $validated['action'] === 'approve';
        Report::whereIn('id', $validated['ids'])->update([
            'status' => $isApprove ? Report::STATUS_APPROVED : Report::STATUS_REJECTED,
            'is_public' => $isApprove,
            'moderated_by' => $request->user()->id,
            'moderated_at' => now(),
        ]);

        AuditLogger::log('report.bulk_moderated', null, null, [
            'action' => $validated['action'],
            'count' => count($validated['ids']),
        ], $request->user()->id, $request);

        return response()->json(['message' => 'Reports updated successfully.']);
    }
}
