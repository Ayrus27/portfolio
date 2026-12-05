<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Kreait\Firebase\Contract\Database;
use Throwable;

class PortfolioController extends Controller
{
    /**
     * Read all portfolio projects stored under the `projects` node in Firebase Realtime Database.
     */
    public function index(): JsonResponse
    {
        try {
            /** @var Database $database */
            $database = app('firebase.database');
            $snapshot = $database->getReference('projects')->getSnapshot();
            $raw = $snapshot->exists() ? $snapshot->getValue() : [];
            $projects = is_array($raw) ? array_values($raw) : [];

            return response()->json([
                'status' => 'ok',
                'node' => 'projects',
                'count' => count($projects),
                'data' => $projects,
            ]);
        } catch (Throwable $exception) {
            Log::error('Gagal membaca node projects dari Firebase Realtime Database.', [
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengambil data proyek dari Firebase Realtime Database.',
            ], 500);
        }
    }

    /**
     * Validate and store a portfolio project item into the `projects` node in Firebase Realtime Database.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'slug' => ['nullable', 'string', 'max:120'],
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'summary' => ['required', 'string', 'min:10', 'max:320'],
            'year' => ['nullable', 'string', 'max:10'],
            'tech_stack' => ['nullable', 'array'],
            'tech_stack.*' => ['string', 'max:60'],
            'repo_url' => ['nullable', 'url', 'max:255'],
            'image_url' => ['nullable', 'string', 'max:255'],
        ]);

        $key = Str::slug((string) ($validated['slug'] ?? $validated['title']));
        if ($key === '') {
            $key = 'project-' . now()->timestamp;
        }

        $payload = [
            'slug' => $key,
            'title' => (string) $validated['title'],
            'category' => (string) $validated['category'],
            'summary' => (string) $validated['summary'],
            'year' => (string) ($validated['year'] ?? date('Y')),
            'tech_stack' => array_values($validated['tech_stack'] ?? []),
            'repo_url' => $validated['repo_url'] ?? null,
            'image_url' => $validated['image_url'] ?? null,
            'updated_at' => now()->toIso8601String(),
        ];

        try {
            /** @var Database $database */
            $database = app('firebase.database');
            $database->getReference('projects')->getChild($key)->set($payload);

            return response()->json([
                'status' => 'created',
                'node' => "projects/{$key}",
                'key' => $key,
                'data' => $payload,
            ], 201);
        } catch (Throwable $exception) {
            Log::error('Gagal menyimpan proyek ke Firebase Realtime Database.', [
                'key' => $key,
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menyimpan data proyek ke Firebase Realtime Database.',
            ], 500);
        }
    }
}
