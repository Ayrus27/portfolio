<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PortfolioPayloadService;
use Illuminate\Http\JsonResponse;

class PortfolioController extends Controller
{
    public function __construct(private readonly PortfolioPayloadService $payloadService)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json($this->payloadService->build());
    }
}
