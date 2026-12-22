<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CorrectionRequest extends Model
{
    protected $fillable = [
        'report_id',
        'user_id',
        'requester_email',
        'field_name',
        'current_value',
        'proposed_value',
        'reason',
        'status',
        'reviewed_by',
    ];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }
}
