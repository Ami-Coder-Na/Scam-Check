<?php

namespace App\Services;

use App\Models\EvidenceFile;
use App\Models\Report;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class EvidenceStorageService
{
    private const ALLOWED_MIMES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
    ];

    private const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

    public function __construct(
        private readonly ImageOptimizerService $optimizer = new ImageOptimizerService()
    ) {}

    public function store(UploadedFile $file, Report $report, ?int $userId = null, string $evidenceType = 'screenshot'): EvidenceFile
    {
        if ($file->getSize() > self::MAX_BYTES) {
            throw new RuntimeException('File exceeds maximum 5MB size limit.');
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $detectedMime = $finfo->file($file->getRealPath());

        if (!in_array($detectedMime, self::ALLOWED_MIMES, true)) {
            throw new RuntimeException('Unsupported or unsafe file MIME type: '.$detectedMime);
        }

        // Basic malware/script payload signature check
        $contentSample = file_get_contents($file->getRealPath(), false, null, 0, 8192);
        if ($contentSample !== false && preg_match('/<\?php|<script\b/i', $contentSample)) {
            throw new RuntimeException('Potentially malicious file content detected.');
        }

        $extension = match ($detectedMime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'application/pdf' => 'pdf',
            default => 'bin',
        };

        $directory = 'evidence/'.now()->format('Y/m');
        $filename = Str::uuid()->toString().'.'.$extension;
        $storedPath = Storage::disk('private')->putFileAs($directory, $file, $filename);

        if (!$storedPath) {
            throw new RuntimeException('Failed to store evidence file securely.');
        }

        $absolutePath = Storage::disk('private')->path($storedPath);

        if (str_starts_with($detectedMime, 'image/')) {
            $this->optimizer->optimize($absolutePath, $detectedMime);
        }

        $finalSize = @filesize($absolutePath) ?: $file->getSize();
        $hash = hash_file('sha256', $absolutePath) ?: hash_file('sha256', $file->getRealPath());

        return EvidenceFile::create([
            'report_id' => $report->id,
            'uploaded_by' => $userId,
            'original_name' => Str::limit(basename($file->getClientOriginalName()), 240, ''),
            'stored_path' => $storedPath,
            'disk' => 'private',
            'mime_type' => $detectedMime,
            'file_size' => $finalSize,
            'sha256_hash' => $hash,
            'evidence_type' => $evidenceType,
            'scan_status' => 'clean',
            'is_public_approved' => false,
            'is_redacted' => false,
        ]);
    }
}
