<?php

namespace App\Support;

use function base_path;
use function env;

class FirebaseCredentialsResolver
{
    /**
     * Resolve Firebase service account credentials from Base64 env, inline JSON env, or file path.
     *
     * @return array<string, mixed>|string|null
     */
    public static function resolve(): array|string|null
    {
        $base64 = env('FIREBASE_CREDENTIALS_BASE64');
        if (is_string($base64) && trim($base64) !== '') {
            $resolved = self::parseValue($base64);
            if ($resolved !== null) {
                return $resolved;
            }
        }

        $raw = env('FIREBASE_CREDENTIALS', env('GOOGLE_APPLICATION_CREDENTIALS'));
        if (is_string($raw) && trim($raw) !== '') {
            return self::parseValue($raw);
        }

        return null;
    }

    /**
     * @return array<string, mixed>|string|null
     */
    public static function parseValue(string $raw): array|string|null
    {
        $trimmed = trim($raw);
        if ($trimmed === '') {
            return null;
        }

        if (
            (str_starts_with($trimmed, '"') && str_ends_with($trimmed, '"'))
            || (str_starts_with($trimmed, "'") && str_ends_with($trimmed, "'"))
        ) {
            $trimmed = trim(substr($trimmed, 1, -1));
        }

        if ($trimmed === '' || strtolower($trimmed) === 'null') {
            return null;
        }

        if (str_starts_with($trimmed, '{')) {
            return self::decodeServiceAccountJson($trimmed);
        }

        if (strlen($trimmed) <= 1024 && ! str_contains($trimmed, "\n") && ! str_contains($trimmed, "\r")) {
            if (@is_file($trimmed)) {
                return $trimmed;
            }

            if (function_exists('base_path')) {
                $appPath = base_path($trimmed);
                if (@is_file($appPath)) {
                    return $appPath;
                }
            }
        }

        return self::decodeBase64ServiceAccount($trimmed);
    }

    /**
     * @return array<string, mixed>|null
     */
    private static function decodeBase64ServiceAccount(string $value): ?array
    {
        $compact = preg_replace('/\s+/', '', $value);
        if (! is_string($compact) || $compact === '') {
            return null;
        }

        $normalized = strtr($compact, '-_', '+/');
        $remainder = strlen($normalized) % 4;
        if ($remainder > 0) {
            $normalized .= str_repeat('=', 4 - $remainder);
        }

        $decoded = base64_decode($normalized, true);
        if (! is_string($decoded)) {
            return null;
        }

        $trimmedJson = trim($decoded);
        if (! str_starts_with($trimmedJson, '{')) {
            return null;
        }

        return self::decodeServiceAccountJson($trimmedJson);
    }

    /**
     * @return array<string, mixed>|null
     */
    private static function decodeServiceAccountJson(string $json): ?array
    {
        $decoded = json_decode($json, true);

        if (! is_array($decoded)) {
            $repaired = preg_replace("/\r\n|\r|\n/", '\n', $json);
            if (is_string($repaired)) {
                $decoded = json_decode($repaired, true);
            }
        }

        if (! is_array($decoded)) {
            return null;
        }

        if (isset($decoded['private_key']) && is_string($decoded['private_key'])) {
            $decoded['private_key'] = str_replace(['\n', "\r\n"], "\n", $decoded['private_key']);
        }

        return $decoded;
    }
}
