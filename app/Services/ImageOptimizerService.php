<?php

namespace App\Services;

class ImageOptimizerService
{
    private const MAX_DIMENSION = 1920;
    private const JPEG_QUALITY = 82;
    private const WEBP_QUALITY = 82;
    private const PNG_COMPRESSION = 7;

    /**
     * Optimize an image file in-place (strip EXIF/metadata, resize if oversized, compress with high visual quality).
     * Gracefully no-ops if the required GD codec is unavailable in the host PHP build.
     *
     * @return array{optimized: bool, width: int|null, height: int|null, new_size: int}
     */
    public function optimize(string $filePath, string $mimeType): array
    {
        $originalSize = @filesize($filePath) ?: 0;

        if (!extension_loaded('gd') || !in_array($mimeType, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return ['optimized' => false, 'width' => null, 'height' => null, 'new_size' => $originalSize];
        }

        $image = $this->createResource($filePath, $mimeType);
        if (!$image) {
            return ['optimized' => false, 'width' => null, 'height' => null, 'new_size' => $originalSize];
        }

        $origWidth = imagesx($image);
        $origHeight = imagesy($image);
        $targetImage = $image;

        if ($origWidth > self::MAX_DIMENSION || $origHeight > self::MAX_DIMENSION) {
            $ratio = min(self::MAX_DIMENSION / $origWidth, self::MAX_DIMENSION / $origHeight);
            $newWidth = max(1, (int) round($origWidth * $ratio));
            $newHeight = max(1, (int) round($origHeight * $ratio));

            $resized = imagecreatetruecolor($newWidth, $newHeight);
            if ($resized) {
                if (in_array($mimeType, ['image/png', 'image/webp'], true)) {
                    imagealphablending($resized, false);
                    imagesavealpha($resized, true);
                    $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
                    imagefilledrectangle($resized, 0, 0, $newWidth, $newHeight, $transparent);
                }
                imagecopyresampled($resized, $image, 0, 0, 0, 0, $newWidth, $newHeight, $origWidth, $origHeight);
                imagedestroy($image);
                $targetImage = $resized;
            }
        }

        $finalWidth = imagesx($targetImage);
        $finalHeight = imagesy($targetImage);

        $tmpPath = $filePath.'.opt';
        $saved = $this->saveResource($targetImage, $tmpPath, $mimeType);
        imagedestroy($targetImage);

        if ($saved && file_exists($tmpPath)) {
            $newSize = filesize($tmpPath) ?: $originalSize;
            $wasResized = ($finalWidth !== $origWidth || $finalHeight !== $origHeight);

            // Replace original if resized (also strips EXIF) or if file size decreased
            if ($wasResized || $newSize <= $originalSize || $mimeType === 'image/jpeg') {
                @rename($tmpPath, $filePath);
                return ['optimized' => true, 'width' => $finalWidth, 'height' => $finalHeight, 'new_size' => filesize($filePath) ?: $newSize];
            }

            @unlink($tmpPath);
        }

        return ['optimized' => false, 'width' => $origWidth, 'height' => $origHeight, 'new_size' => $originalSize];
    }

    private function createResource(string $filePath, string $mimeType): \GdImage|false
    {
        return match ($mimeType) {
            'image/jpeg' => function_exists('imagecreatefromjpeg') ? @imagecreatefromjpeg($filePath) : false,
            'image/png' => function_exists('imagecreatefrompng') ? @imagecreatefrompng($filePath) : false,
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($filePath) : false,
            default => false,
        };
    }

    private function saveResource(\GdImage $image, string $destPath, string $mimeType): bool
    {
        if ($mimeType === 'image/jpeg' && function_exists('imagejpeg')) {
            imageinterlace($image, true);
            return @imagejpeg($image, $destPath, self::JPEG_QUALITY);
        }

        if ($mimeType === 'image/png' && function_exists('imagepng')) {
            imagealphablending($image, false);
            imagesavealpha($image, true);
            return @imagepng($image, $destPath, self::PNG_COMPRESSION);
        }

        if ($mimeType === 'image/webp' && function_exists('imagewebp')) {
            return @imagewebp($image, $destPath, self::WEBP_QUALITY);
        }

        return false;
    }
}
