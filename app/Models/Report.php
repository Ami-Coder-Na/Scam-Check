<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Report extends Model
{
    use SoftDeletes;

    public const STATUS_PENDING_REVIEW = 'pending_review';
    public const STATUS_COMMUNITY_REPORTED = 'community_reported';
    public const STATUS_UNDER_REVIEW = 'under_review';
    public const STATUS_EVIDENCE_REQUESTED = 'evidence_requested';
    public const STATUS_REVIEWED_EVIDENCE_AVAILABLE = 'reviewed_evidence_available';
    public const STATUS_DISPUTED = 'disputed';
    public const STATUS_INCONCLUSIVE = 'inconclusive';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_RESOLVED = 'resolved';
    public const STATUS_REMOVED = 'removed';

    public const PUBLIC_STATUSES = [
        self::STATUS_COMMUNITY_REPORTED,
        self::STATUS_UNDER_REVIEW,
        self::STATUS_REVIEWED_EVIDENCE_AVAILABLE,
        self::STATUS_DISPUTED,
        self::STATUS_INCONCLUSIVE,
        self::STATUS_RESOLVED,
    ];

    protected $fillable = [
        'tracking_id',
        'user_id',
        'reporter_name',
        'reporter_email',
        'reporter_phone',
        'is_anonymous',
        'title',
        'slug',
        'scam_type',
        'category_id',
        'subcategory_id',
        'entity_id',
        'entity_name',
        'website_url',
        'normalized_domain',
        'facebook_url',
        'normalized_facebook',
        'phone_number',
        'normalized_phone',
        'mfs_account_type',
        'mfs_account_number',
        'normalized_mfs',
        'transaction_id',
        'business_name',
        'email',
        'district',
        'location_details',
        'incident_date',
        'description',
        'interaction_start',
        'promised_what',
        'how_fraud_occurred',
        'after_payment',
        'financial_loss_bdt',
        'additional_info',
        'status',
        'is_public',
        'admin_review_note',
        'rejection_reason',
        'helpful_count',
        'views_count',
        'comments_count',
        'consent_given',
        'ip_hash',
        'published_at',
        'reviewed_at',
        'reviewed_by',
    ];

    protected $hidden = [
        'reporter_email',
        'reporter_phone',
        'ip_hash',
        'transaction_id',
    ];

    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'is_public' => 'boolean',
            'consent_given' => 'boolean',
            'incident_date' => 'date',
            'published_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'financial_loss_bdt' => 'decimal:2',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_public', true)
            ->whereIn('status', self::PUBLIC_STATUSES);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(Subcategory::class);
    }

    public function entity(): BelongsTo
    {
        return $this->belongsTo(Entity::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'report_categories');
    }

    public function entities(): BelongsToMany
    {
        return $this->belongsToMany(Entity::class, 'report_entities')
            ->withPivot('linked_by', 'notes')
            ->withTimestamps();
    }

    public function evidenceFiles(): HasMany
    {
        return $this->hasMany(EvidenceFile::class);
    }

    public function publicEvidenceFiles(): HasMany
    {
        return $this->hasMany(EvidenceFile::class)
            ->where('is_public_approved', true)
            ->where('scan_status', 'clean');
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(ReportStatusHistory::class)->orderByDesc('created_at');
    }

    public function moderationActions(): HasMany
    {
        return $this->hasMany(ModerationAction::class)->orderByDesc('created_at');
    }

    public function moderationNotes(): HasMany
    {
        return $this->hasMany(ModerationNote::class)->orderByDesc('created_at');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(ReportComment::class);
    }

    public function approvedComments(): HasMany
    {
        return $this->hasMany(ReportComment::class)
            ->where('status', 'approved')
            ->whereNull('parent_id')
            ->orderByDesc('created_at');
    }

    public function responses(): HasMany
    {
        return $this->hasMany(ReportResponse::class);
    }

    public function approvedResponses(): HasMany
    {
        return $this->hasMany(ReportResponse::class)
            ->where('status', 'approved')
            ->orderByDesc('created_at');
    }

    public function disputes(): HasMany
    {
        return $this->hasMany(DisputeRequest::class);
    }

    public function appeals(): HasMany
    {
        return $this->hasMany(AppealRequest::class);
    }

    public function corrections(): HasMany
    {
        return $this->hasMany(CorrectionRequest::class);
    }
}
