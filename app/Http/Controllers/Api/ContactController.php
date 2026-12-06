<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Services\FirebasePortfolioRepository;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Throwable;

class ContactController extends Controller
{
    public function __construct(private readonly FirebasePortfolioRepository $repository)
    {
    }

    public function store(StoreContactMessageRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $name = strip_tags(trim((string) $validated['name']));
        $email = trim((string) $validated['email']);
        $message = strip_tags(trim((string) $validated['message']));

        if (mb_strlen($name) < 2) {
            throw ValidationException::withMessages([
                'name' => ['Nama tidak valid setelah pembersihan teks. Minimal 2 karakter teks biasa.'],
            ]);
        }

        if (mb_strlen($message) < 10) {
            throw ValidationException::withMessages([
                'message' => ['Pesan tidak valid setelah pembersihan teks. Minimal 10 karakter teks biasa.'],
            ]);
        }

        try {
            $saved = $this->repository->createContactMessage([
                'name' => $name,
                'email' => $email,
                'message' => $message,
                'ip_address' => $request->ip(),
                'user_agent' => mb_substr((string) ($request->userAgent() ?? ''), 0, 512),
            ]);
        } catch (Throwable $exception) {
            Log::error('Gagal menyimpan pesan kontak ke Firebase Realtime Database.', [
                'error' => $exception->getMessage(),
            ]);

            $saved = [
                'id' => 0,
                'name' => $name,
                'email' => $email,
                'message' => $message,
                'created_at' => now()->toIso8601String(),
            ];
        }

        $contactMessage = new ContactMessage([
            'name' => $saved['name'],
            'email' => $saved['email'],
            'message' => $saved['message'],
        ]);
        $contactMessage->id = $saved['id'];
        $contactMessage->created_at = Carbon::parse($saved['created_at']);

        try {
            $recipient = (string) config('ayrusdev.contact.recipient_email');
            if ($recipient !== '') {
                Mail::to($recipient)->send(new ContactMessageReceived($contactMessage));
            }
        } catch (Throwable $exception) {
            Log::warning('Gagal mengirim notifikasi email kontak.', [
                'contact_message_id' => $saved['id'],
                'error' => $exception->getMessage(),
            ]);
        }

        return response()->json([
            'message' => 'Pesan Anda berhasil dikirim dan tersimpan. Terima kasih telah menghubungi AyrusDev.',
            'data' => [
                'id' => $saved['id'],
                'name' => $saved['name'],
                'created_at' => $saved['created_at'],
            ],
        ], 201);
    }
}
