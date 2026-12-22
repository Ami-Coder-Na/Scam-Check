<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Entity extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'entity_uid',
        'name',
        'entity_type',
        'primary_identifier',
        'normalized_identifier',
        'website_url',
        'facebook_url',
        'phone_number',
        'email',
        'public_status',
        'submitted_reports_count',
        'reviewed_reports_count',
        'disputes_count',
        'search_count',
        'first_reported_at',
        'last_reported_at',
    ];

    protected function casts(): array
    {
        return [
            'first_reported_at' => 'datetime',
            'last_reported_at' => 'datetime',
        ];
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class);
    }

    public function linkedReports(): BelongsToMany
    {
        return $this->belongsToMany(Report::class, 'report_entities')
            ->withPivot('linked_by', 'notes')
            ->withTimestamps();
    }
}
