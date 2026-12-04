<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CommentStreamController extends Controller
{
    public function stream(Request $request): StreamedResponse
    {
        $afterId = max(
            0,
            (int) $request->query('after_id', 0),
            (int) $request->header('Last-Event-ID', 0),
        );

        // Release PHP session lock before streaming so concurrent API requests do not block.
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_write_close();
        }

        return response()->stream(function () use ($afterId): void {
            echo "retry: 3000\n\n";

            $cursorId = $afterId;
            $attempts = app()->runningUnitTests() ? 1 : 2;

            for ($i = 0; $i < $attempts; $i++) {
                if (connection_aborted() !== 0) {
                    break;
                }

                $newComments = Comment::query()
                    ->where('is_visible', true)
                    ->where('id', '>', $cursorId)
                    ->orderBy('id')
                    ->limit(25)
                    ->get();

                if ($newComments->isNotEmpty()) {
                    $total = Comment::query()
                        ->where('is_visible', true)
                        ->count();

                    foreach ($newComments as $comment) {
                        $payload = json_encode([
                            'comment' => $comment->toPublicArray(),
                            'total' => $total,
                        ], JSON_UNESCAPED_UNICODE);

                        echo "id: {$comment->id}\n";
                        echo "event: comment\n";
                        echo "data: {$payload}\n\n";
                        $cursorId = $comment->id;
                    }

                    $this->flushStream();
                    break;
                }

                if ($i === 0 && $attempts > 1) {
                    $this->flushStream();
                    usleep(600000);
                }
            }

            $heartbeat = json_encode([
                'latest_id' => $cursorId,
                'timestamp' => now()->toIso8601String(),
            ], JSON_UNESCAPED_UNICODE);

            echo "event: heartbeat\n";
            echo "data: {$heartbeat}\n\n";
            $this->flushStream();
        }, 200, [
            'Content-Type' => 'text/event-stream; charset=utf-8',
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Connection' => 'keep-alive',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    private function flushStream(): void
    {
        if (app()->runningUnitTests()) {
            return;
        }

        if (ob_get_level() > 0) {
            @ob_flush();
        }

        flush();
    }
}
