<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AbuseReport extends Model
{
    protected $fillable = ['report_id', 'user_id', 'reason', 'details', 'status', 'reviewed_by'];

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }
}
