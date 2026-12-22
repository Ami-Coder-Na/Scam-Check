<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DisputeRequest extends Model
{
    protected $fillable = [
        'report_id',
        'user_id',
        'claimant_name',
        'claimant_email',
        'claimant_phone',
        'relationship',
        'reason',
        'details',
        'counter_evidence_path',
        'status',
        'resolution_note',
        'reviewed_by',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return ['reviewed_at' => 'datetime'];
    }

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }
}
