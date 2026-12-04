<?php

namespace App\Http\Controllers;

use App\Services\PortfolioPayloadService;
use Illuminate\Contracts\View\View;

class PortfolioPageController extends Controller
{
    public function __construct(private readonly PortfolioPayloadService $payloadService)
    {
    }

    public function index(): View
    {
        return view('portfolio', [
            'initialData' => $this->payloadService->build(),
        ]);
    }
}
