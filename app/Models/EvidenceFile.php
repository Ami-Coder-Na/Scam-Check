<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class EvidenceFile extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'report_id',
        'uploaded_by',
        'original_name',
        'stored_path',
        'disk',
        'mime_type',
        'file_size',
        'sha256_hash',
        'evidence_type',
        'scan_status',
        'is_public_approved',
        'is_redacted',
        'caption',
    ];

    protected $hidden = ['stored_path', 'disk'];

    protected function casts(): array
    {
        return [
            'is_public_approved' => 'boolean',
            'is_redacted' => 'boolean',
        ];
    }

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
