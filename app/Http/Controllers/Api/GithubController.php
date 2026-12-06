<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GithubStatsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GithubController extends Controller
{
    public function __construct(private readonly GithubStatsService $githubStats)
    {
    }

    public function show(Request $request): JsonResponse
    {
        $forceRefresh = $request->boolean('refresh');
        $data = $this->githubStats->getActivity(null, $forceRefresh);

        $isHealthy = ($data['status'] ?? '') === 'ok'
            && empty($data['stale'])
            && empty($data['languages_needs_client_fallback']);

        $cacheControl = ($forceRefresh || ! $isHealthy)
            ? 'no-store'
            : 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600';

        return response()->json($data, 200, [
            'Cache-Control' => $cacheControl,
        ]);
    }
}
