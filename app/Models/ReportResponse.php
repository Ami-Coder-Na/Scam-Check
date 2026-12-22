<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportResponse extends Model
{
    protected $fillable = [
        'report_id',
        'respondent_name',
        'respondent_email',
        'respondent_role',
        'response_text',
        'status',
        'reviewed_by',
    ];

    protected $hidden = ['respondent_email'];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }
}
