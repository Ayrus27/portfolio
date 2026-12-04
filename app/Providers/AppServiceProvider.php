<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        RateLimiter::for('contact', function (Request $request): Limit {
            return Limit::perMinute(5)
                ->by($request->ip() ?: 'contact-fallback')
                ->response(function () {
                    return response()->json([
                        'message' => 'Terlalu banyak percobaan pengiriman pesan. Silakan tunggu satu menit sebelum mengirim kembali.',
                    ], 429);
                });
        });

        RateLimiter::for('comments', function (Request $request): Limit {
            return Limit::perMinute(6)
                ->by($request->ip() ?: 'comments-fallback')
                ->response(function () {
                    return response()->json([
                        'message' => 'Terlalu banyak komentar dikirim dalam waktu singkat. Silakan tunggu sebentar.',
                    ], 429);
                });
        });
    }
}
