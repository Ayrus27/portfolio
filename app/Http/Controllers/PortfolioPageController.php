<?php

namespace App\Http\Controllers;

use App\Services\PortfolioPayloadService;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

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

    public function whatsapp(Request $request): RedirectResponse
    {
        $rawNumber = (string) config('ayrusdev.contact.whatsapp_number', '6281328337252');
        $number = preg_replace('/\D+/', '', $rawNumber) ?: '6281328337252';
        $defaultText = 'Halo Surya Subekti (AyrusDev), saya ingin menghubungi Anda melalui portofolio.';
        $customText = trim((string) $request->query('text', ''));
        $message = $customText !== '' ? mb_substr($customText, 0, 1500) : $defaultText;

        return redirect()->away('https://wa.me/' . $number . '?text=' . rawurlencode($message));
    }
}
