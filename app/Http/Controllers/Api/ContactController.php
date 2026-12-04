<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Throwable;

class ContactController extends Controller
{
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

        $contactMessage = ContactMessage::query()->create([
            'name' => $name,
            'email' => $email,
            'message' => $message,
            'ip_address' => $request->ip(),
            'user_agent' => mb_substr((string) ($request->userAgent() ?? ''), 0, 512),
        ]);

        try {
            $recipient = (string) config('ayrusdev.contact.recipient_email');
            if ($recipient !== '') {
                Mail::to($recipient)->send(new ContactMessageReceived($contactMessage));
            }
        } catch (Throwable $exception) {
            Log::warning('Gagal mengirim notifikasi email kontak.', [
                'contact_message_id' => $contactMessage->id,
                'error' => $exception->getMessage(),
            ]);
        }

        return response()->json([
            'message' => 'Pesan Anda berhasil dikirim dan tersimpan. Terima kasih telah menghubungi AyrusDev.',
            'data' => [
                'id' => $contactMessage->id,
                'name' => $contactMessage->name,
                'created_at' => $contactMessage->created_at?->toIso8601String(),
            ],
        ], 201);
    }
}
