<?php

namespace App\Services;

class IdentifierNormalizer
{
    public static function normalizePhone(?string $phone): ?string
    {
        if (!$phone) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $phone);
        if (!$digits) {
            return null;
        }

        if (str_starts_with($digits, '880') && strlen($digits) === 13) {
            return $digits;
        }

        if (str_starts_with($digits, '01') && strlen($digits) === 11) {
            return '88'.$digits;
        }

        if (str_starts_with($digits, '1') && strlen($digits) === 10) {
            return '880'.$digits;
        }

        return $digits;
    }

    public static function maskPhone(?string $phone): ?string
    {
        if (!$phone) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $phone);
        if (strlen($digits) < 7) {
            return str_repeat('*', strlen($digits));
        }

        return substr($digits, 0, 4).str_repeat('*', max(3, strlen($digits) - 7)).substr($digits, -3);
    }

    public static function normalizeDomain(?string $url): ?string
    {
        if (!$url) {
            return null;
        }

        $trimmed = trim($url);
        if (!preg_match('#^https?://#i', $trimmed)) {
            $trimmed = 'https://'.$trimmed;
        }

        $host = parse_url($trimmed, PHP_URL_HOST);
        if (!$host) {
            return null;
        }

        $host = strtolower($host);
        return preg_replace('/^www\./', '', $host);
    }

    public static function normalizeFacebook(?string $url): ?string
    {
        if (!$url) {
            return null;
        }

        $trimmed = trim($url);
        if (!preg_match('#^https?://#i', $trimmed)) {
            $trimmed = 'https://'.$trimmed;
        }

        $parts = parse_url($trimmed);
        if (!isset($parts['host'])) {
            return strtolower(trim($url, '/'));
        }

        $host = strtolower(preg_replace('/^(www\.|m\.|mbasic\.)/', '', $parts['host']));
        if ($host === 'fb.com') {
            $host = 'facebook.com';
        }

        $path = isset($parts['path']) ? trim($parts['path'], '/') : '';
        return $path ? "{$host}/{$path}" : $host;
    }
}
