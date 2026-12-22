<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AbuseReport;
use App\Models\Bookmark;
use App\Models\Entity;
use App\Models\Report;
use App\Models\ReportComment;
use App\Models\ReportHelpfulVote;
use App\Models\ReportStatusHistory;
use App\Services\AuditLogger;
use App\Services\EvidenceStorageService;
use App\Services\IdentifierNormalizer;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReportController extends Controller
{
    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        $category = $request->query('category');
        $status = $request->query('status');
        $district = $request->query('district');
        $scamType = $request->query('scam_type');
        $sort = $request->query('sort', 'newest');

        $query = Report::published()
            ->with([
                'category:id,name_en,name_bn,slug',
                'entity:id,entity_uid,name,public_status,submitted_reports_count',
                'publicEvidenceFiles' => fn ($q) => $q->where('mime_type', 'like', 'image/%')->limit(1),
            ])
            ->withCount(['publicEvidenceFiles']);

        if ($q !== '') {
            $normPhone = IdentifierNormalizer::normalizePhone($q);
            $normDomain = IdentifierNormalizer::normalizeDomain($q);
            $normFb = IdentifierNormalizer::normalizeFacebook($q);

            $query->where(function ($sub) use ($q, $normPhone, $normDomain, $normFb) {
                $like = '%'.$q.'%';
                $sub->where('title', 'like', $like)
                    ->orWhere('entity_name', 'like', $like)
                    ->orWhere('business_name', 'like', $like)
                    ->orWhere('tracking_id', $q)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('transaction_id', $q);

                if ($normPhone) {
                    $sub->orWhere('normalized_phone', 'like', '%'.$normPhone.'%')
                        ->orWhere('normalized_mfs', 'like', '%'.$normPhone.'%');
                }
                if ($normDomain) {
                    $sub->orWhere('normalized_domain', 'like', '%'.$normDomain.'%');
                }
                if ($normFb) {
                    $sub->orWhere('normalized_facebook', 'like', '%'.$normFb.'%');
                }
            });
        }

        if ($category) {
            $query->whereHas('category', fn ($c) => $c->where('slug', $category)->orWhere('id', $category));
        }

        if ($status && in_array($status, Report::PUBLIC_STATUSES, true)) {
            $query->where('status', $status);
        }

        if ($district) {
            $query->where('district', $district);
        }

        if ($scamType) {
            $query->where('scam_type', $scamType);
        }

        match ($sort) {
            'most_discussed' => $query->orderByDesc('comments_count')->orderByDesc('published_at'),
            'relevant' => $query->orderByDesc('helpful_count')->orderByDesc('views_count'),
            default => $query->orderByDesc('published_at'),
        };

        $paginated = $query->paginate(12);
        $paginated->getCollection()->transform(fn (Report $r) => $this->formatPublicSummary($r));

        $similarEntities = [];
        if ($q !== '') {
            $similarEntities = Entity::where('name', 'like', '%'.$q.'%')
                ->orWhere('normalized_identifier', 'like', '%'.$q.'%')
                ->limit(5)
                ->get(['id', 'entity_uid', 'name', 'entity_type', 'public_status', 'submitted_reports_count']);
        }

        return response()->json([
            'reports' => $paginated,
            'similar_entities' => $similarEntities,
        ]);
    }

    public function suggestions(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['suggestions' => []]);
        }

        $entities = Entity::where('name', 'like', '%'.$q.'%')
            ->orWhere('primary_identifier', 'like', '%'.$q.'%')
            ->limit(5)
            ->get(['entity_uid', 'name', 'entity_type', 'submitted_reports_count']);

        $reports = Report::published()
            ->where(fn ($sub) => $sub->where('entity_name', 'like', '%'.$q.'%')->orWhere('title', 'like', '%'.$q.'%'))
            ->limit(5)
            ->get(['slug', 'entity_name', 'title', 'status']);

        return response()->json([
            'entities' => $entities,
            'reports' => $reports,
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $report = Report::published()
            ->with([
                'category:id,name_en,name_bn,slug',
                'subcategory:id,name_en,name_bn,slug',
                'entity:id,entity_uid,name,entity_type,public_status,submitted_reports_count,reviewed_reports_count',
                'publicEvidenceFiles:id,report_id,original_name,mime_type,file_size,evidence_type,is_redacted,caption,created_at',
                'approvedComments.user:id,name',
                'approvedComments.replies.user:id,name',
                'approvedResponses:id,report_id,respondent_name,respondent_role,response_text,created_at',
                'statusHistory:id,report_id,old_status,new_status,reason,created_at',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        $report->increment('views_count');

        $related = Report::published()
            ->where('id', '!=', $report->id)
            ->where(function ($q) use ($report) {
                $q->where('category_id', $report->category_id);
                if ($report->entity_id) {
                    $q->orWhere('entity_id', $report->entity_id);
                }
            })
            ->limit(4)
            ->get()
            ->map(fn (Report $r) => $this->formatPublicSummary($r));

        $user = auth('sanctum')->user();
        $isBookmarked = $user ? Bookmark::where('user_id', $user->id)->where('report_id', $report->id)->exists() : false;

        return response()->json([
            'report' => [
                'id' => $report->id,
                'tracking_id' => $report->tracking_id,
                'title' => $report->title,
                'slug' => $report->slug,
                'scam_type' => $report->scam_type,
                'category' => $report->category,
                'subcategory' => $report->subcategory,
                'entity' => $report->entity,
                'entity_name' => $report->entity_name,
                'business_name' => $report->business_name,
                'website_url' => $report->website_url,
                'facebook_url' => $report->facebook_url,
                'masked_phone' => IdentifierNormalizer::maskPhone($report->phone_number),
                'mfs_account_type' => $report->mfs_account_type,
                'masked_mfs' => IdentifierNormalizer::maskPhone($report->mfs_account_number),
                'district' => $report->district,
                'incident_date' => $report->incident_date?->toDateString(),
                'description' => $report->description,
                'interaction_start' => $report->interaction_start,
                'promised_what' => $report->promised_what,
                'how_fraud_occurred' => $report->how_fraud_occurred,
                'after_payment' => $report->after_payment,
                'financial_loss_bdt' => $report->financial_loss_bdt,
                'additional_info' => $report->additional_info,
                'status' => $report->status,
                'admin_review_note' => $report->admin_review_note,
                'helpful_count' => $report->helpful_count,
                'views_count' => $report->views_count,
                'comments_count' => $report->comments_count,
                'published_at' => $report->published_at,
                'updated_at' => $report->updated_at,
                'evidence_files' => $report->publicEvidenceFiles,
                'comments' => $report->approvedComments,
                'responses' => $report->approvedResponses,
                'status_history' => $report->statusHistory,
                'is_bookmarked' => $isBookmarked,
            ],
            'related_reports' => $related,
        ]);
    }

    public function store(Request $request, EvidenceStorageService $evidenceService): JsonResponse
    {
        $validated = $request->validate([
            'scam_type' => ['required', 'string', 'max:60'],
            'title' => ['required', 'string', 'min:8', 'max:255'],
            'entity_name' => ['required', 'string', 'min:2', 'max:200'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'subcategory_id' => ['nullable', 'integer', 'exists:subcategories,id'],
            'website_url' => ['nullable', 'url', 'max:500'],
            'facebook_url' => ['nullable', 'url', 'max:500'],
            'phone_number' => ['nullable', 'string', 'max:40'],
            'mfs_account_type' => ['nullable', 'in:bkash,nagad,rocket,upay,bank,other'],
            'mfs_account_number' => ['nullable', 'string', 'max:40'],
            'transaction_id' => ['nullable', 'string', 'max:120'],
            'business_name' => ['nullable', 'string', 'max:200'],
            'email' => ['nullable', 'email', 'max:160'],
            'district' => ['nullable', 'string', 'max:80'],
            'location_details' => ['nullable', 'string', 'max:255'],
            'incident_date' => ['nullable', 'date', 'before_or_equal:today'],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'interaction_start' => ['nullable', 'string', 'max:1500'],
            'promised_what' => ['nullable', 'string', 'max:1500'],
            'how_fraud_occurred' => ['nullable', 'string', 'max:2500'],
            'after_payment' => ['nullable', 'string', 'max:1500'],
            'financial_loss_bdt' => ['nullable', 'numeric', 'min:0', 'max:100000000'],
            'additional_info' => ['nullable', 'string', 'max:1500'],
            'reporter_name' => ['nullable', 'string', 'max:120'],
            'reporter_email' => ['nullable', 'email', 'max:160'],
            'reporter_phone' => ['nullable', 'string', 'max:30'],
            'is_anonymous' => ['nullable', 'boolean'],
            'consent_given' => ['required', 'accepted'],
            'evidence.*' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $user = auth('sanctum')->user();

        $report = DB::transaction(function () use ($validated, $request, $user, $evidenceService) {
            $year = now()->format('Y');
            $nextNumber = (Report::withTrashed()->max('id') ?? 0) + 1;
            $trackingId = sprintf('SA-BD-%s-%06d', $year, $nextNumber);
            $slug = Str::slug(Str::limit($validated['title'], 60, '')).'-'.strtolower(Str::random(6));

            $report = Report::create([
                'tracking_id' => $trackingId,
                'user_id' => $user?->id,
                'reporter_name' => $validated['reporter_name'] ?? $user?->name,
                'reporter_email' => $validated['reporter_email'] ?? $user?->email,
                'reporter_phone' => $validated['reporter_phone'] ?? $user?->phone,
                'is_anonymous' => (bool) ($validated['is_anonymous'] ?? true),
                'title' => $validated['title'],
                'slug' => $slug,
                'scam_type' => $validated['scam_type'],
                'category_id' => $validated['category_id'],
                'subcategory_id' => $validated['subcategory_id'] ?? null,
                'entity_name' => $validated['entity_name'],
                'website_url' => $validated['website_url'] ?? null,
                'normalized_domain' => IdentifierNormalizer::normalizeDomain($validated['website_url'] ?? null),
                'facebook_url' => $validated['facebook_url'] ?? null,
                'normalized_facebook' => IdentifierNormalizer::normalizeFacebook($validated['facebook_url'] ?? null),
                'phone_number' => $validated['phone_number'] ?? null,
                'normalized_phone' => IdentifierNormalizer::normalizePhone($validated['phone_number'] ?? null),
                'mfs_account_type' => $validated['mfs_account_type'] ?? null,
                'mfs_account_number' => $validated['mfs_account_number'] ?? null,
                'normalized_mfs' => IdentifierNormalizer::normalizePhone($validated['mfs_account_number'] ?? null),
                'transaction_id' => $validated['transaction_id'] ?? null,
                'business_name' => $validated['business_name'] ?? null,
                'email' => $validated['email'] ?? null,
                'district' => $validated['district'] ?? null,
                'location_details' => $validated['location_details'] ?? null,
                'incident_date' => $validated['incident_date'] ?? null,
                'description' => $validated['description'],
                'interaction_start' => $validated['interaction_start'] ?? null,
                'promised_what' => $validated['promised_what'] ?? null,
                'how_fraud_occurred' => $validated['how_fraud_occurred'] ?? null,
                'after_payment' => $validated['after_payment'] ?? null,
                'financial_loss_bdt' => $validated['financial_loss_bdt'] ?? null,
                'additional_info' => $validated['additional_info'] ?? null,
                'status' => Report::STATUS_PENDING_REVIEW,
                'is_public' => false,
                'consent_given' => true,
                'ip_hash' => hash('sha256', (string) $request->ip()),
            ]);

            if ($request->hasFile('evidence')) {
                foreach (array_slice($request->file('evidence'), 0, 5) as $file) {
                    $evidenceService->store($file, $report, $user?->id);
                }
            }

            ReportStatusHistory::create([
                'report_id' => $report->id,
                'old_status' => null,
                'new_status' => Report::STATUS_PENDING_REVIEW,
                'changed_by' => $user?->id,
                'reason' => 'Report submitted by user and queued for moderation review.',
                'created_at' => now(),
            ]);

            return $report;
        });

        if ($user) {
            NotificationService::notifyUser(
                $user->id,
                'report_submitted',
                'Report Submitted: '.$report->tracking_id,
                'রিপোর্ট জমা হয়েছে: '.$report->tracking_id,
                'Your report has entered our moderation review queue.',
                'আপনার রিপোর্টটি যাচাই-বাছাইয়ের জন্য মডারেটরদের কাছে পাঠানো হয়েছে।',
                '/track/'.$report->tracking_id
            );
        }

        AuditLogger::log('report.submitted', $report, null, ['tracking_id' => $report->tracking_id], $user?->id, $request);

        return response()->json([
            'message' => 'Report submitted successfully and is pending moderation review.',
            'tracking_id' => $report->tracking_id,
            'status' => $report->status,
        ], 201);
    }

    public function track(string $trackingId): JsonResponse
    {
        $report = Report::where('tracking_id', strtoupper(trim($trackingId)))
            ->with(['category:id,name_en,name_bn', 'statusHistory:id,report_id,old_status,new_status,reason,created_at'])
            ->firstOrFail();

        return response()->json([
            'tracking_id' => $report->tracking_id,
            'title' => $report->title,
            'entity_name' => $report->entity_name,
            'status' => $report->status,
            'is_public' => $report->is_public,
            'slug' => $report->is_public ? $report->slug : null,
            'admin_review_note' => $report->admin_review_note,
            'rejection_reason' => $report->status === Report::STATUS_REJECTED ? $report->rejection_reason : null,
            'category' => $report->category,
            'created_at' => $report->created_at,
            'reviewed_at' => $report->reviewed_at,
            'status_history' => $report->statusHistory,
        ]);
    }

    public function myReports(Request $request): JsonResponse
    {
        $reports = Report::where('user_id', $request->user()->id)
            ->with('category:id,name_en,name_bn,slug')
            ->latest()
            ->paginate(15);

        return response()->json(['reports' => $reports]);
    }

    public function toggleBookmark(Request $request, int $reportId): JsonResponse
    {
        $report = Report::published()->findOrFail($reportId);
        $userId = $request->user()->id;

        $existing = Bookmark::where('user_id', $userId)->where('report_id', $report->id)->first();
        if ($existing) {
            $existing->delete();
            return response()->json(['bookmarked' => false]);
        }

        Bookmark::create(['user_id' => $userId, 'report_id' => $report->id, 'created_at' => now()]);
        return response()->json(['bookmarked' => true]);
    }

    public function myBookmarks(Request $request): JsonResponse
    {
        $bookmarks = Bookmark::where('user_id', $request->user()->id)
            ->with('report.category:id,name_en,name_bn,slug')
            ->latest('created_at')
            ->get()
            ->filter(fn ($b) => $b->report && $b->report->is_public)
            ->values();

        return response()->json(['bookmarks' => $bookmarks]);
    }

    public function voteHelpful(Request $request, int $reportId): JsonResponse
    {
        $report = Report::published()->findOrFail($reportId);
        $ipHash = hash('sha256', (string) $request->ip());
        $userId = auth('sanctum')->id();

        $already = ReportHelpfulVote::where('report_id', $report->id)
            ->where(fn ($q) => $userId ? $q->where('user_id', $userId) : $q->where('ip_hash', $ipHash))
            ->exists();

        if ($already) {
            return response()->json(['helpful_count' => $report->helpful_count, 'voted' => true]);
        }

        ReportHelpfulVote::create([
            'report_id' => $report->id,
            'user_id' => $userId,
            'ip_hash' => $ipHash,
            'created_at' => now(),
        ]);

        $report->increment('helpful_count');
        return response()->json(['helpful_count' => $report->helpful_count, 'voted' => true]);
    }

    public function addComment(Request $request, int $reportId): JsonResponse
    {
        $report = Report::published()->findOrFail($reportId);
        $validated = $request->validate([
            'body' => ['required', 'string', 'min:5', 'max:1500'],
            'parent_id' => ['nullable', 'integer', 'exists:report_comments,id'],
        ]);

        $comment = ReportComment::create([
            'report_id' => $report->id,
            'user_id' => $request->user()->id,
            'parent_id' => $validated['parent_id'] ?? null,
            'body' => $validated['body'],
            'status' => 'pending', // Always moderated before public display
        ]);

        return response()->json([
            'message' => 'Your comment has been submitted for moderation.',
            'comment' => $comment,
        ], 201);
    }

    public function reportAbuse(Request $request, int $reportId): JsonResponse
    {
        $report = Report::published()->findOrFail($reportId);
        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:120'],
            'details' => ['nullable', 'string', 'max:1500'],
        ]);

        AbuseReport::create([
            'report_id' => $report->id,
            'user_id' => auth('sanctum')->id(),
            'reason' => $validated['reason'],
            'details' => $validated['details'] ?? null,
            'status' => 'pending',
        ]);

        return response()->json(['message' => 'Abuse report submitted for moderator review.'], 201);
    }

    public function uploadAdditionalEvidence(Request $request, int $reportId, EvidenceStorageService $evidenceService): JsonResponse
    {
        $report = Report::findOrFail($reportId);
        $user = $request->user();

        if ($report->user_id !== $user->id && !$user->isStaff()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $request->validate([
            'evidence' => ['required', 'array', 'max:5'],
            'evidence.*' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $files = [];
        foreach ($request->file('evidence') as $file) {
            $files[] = $evidenceService->store($file, $report, $user->id);
        }

        return response()->json(['message' => 'Evidence uploaded securely.', 'files' => $files], 201);
    }

    private function formatPublicSummary(Report $r): array
    {
        $thumb = $r->relationLoaded('publicEvidenceFiles') ? $r->publicEvidenceFiles->first() : null;
        return [
            'id' => $r->id,
            'tracking_id' => $r->tracking_id,
            'title' => $r->title,
            'slug' => $r->slug,
            'scam_type' => $r->scam_type,
            'entity_name' => $r->entity_name,
            'entity' => $r->entity,
            'masked_phone' => IdentifierNormalizer::maskPhone($r->phone_number),
            'district' => $r->district,
            'status' => $r->status,
            'description' => Str::limit($r->description, 120),
            'published_at' => $r->published_at,
            'category' => $r->category,
            'helpful_count' => $r->helpful_count,
            'views_count' => $r->views_count,
            'comments_count' => $r->comments_count,
            'has_evidence' => ($r->public_evidence_files_count ?? 0) > 0,
            'thumbnail_url' => $thumb ? '/api/v1/evidence/'.$thumb->id : null,
        ];
    }
}
