<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\FirebasePortfolioRepository;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CommentStreamController extends Controller
{
    public function __construct(private readonly FirebasePortfolioRepository $repository)
    {
    }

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

        $isServerless = $this->isServerlessRuntime();

        return response()->stream(function () use ($afterId, $isServerless): void {
            echo "retry: 3000\n\n";

            $cursorId = $afterId;
            $attempts = (app()->runningUnitTests() || $isServerless) ? 1 : 2;

            for ($i = 0; $i < $attempts; $i++) {
                if (connection_aborted() !== 0) {
                    break;
                }

                $batch = $this->repository->getVisibleCommentsAfter($cursorId, 25);
                $newComments = $batch['items'];

                if ($newComments !== []) {
                    $total = $batch['total'];

                    foreach ($newComments as $comment) {
                        $payload = json_encode([
                            'comment' => $comment,
                            'total' => $total,
                        ], JSON_UNESCAPED_UNICODE);

                        echo "id: {$comment['id']}\n";
                        echo "event: comment\n";
                        echo "data: {$payload}\n\n";
                        $cursorId = (int) $comment['id'];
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
            'X-Accel-Buffering' => 'no',
        ]);
    }

    private function flushStream(): void
    {
        if (app()->runningUnitTests() || $this->isServerlessRuntime()) {
            return;
        }

        if (ob_get_level() > 0) {
            @ob_flush();
        }

        flush();
    }

    private function isServerlessRuntime(): bool
    {
        return isset($_ENV['VERCEL'])
            || isset($_SERVER['VERCEL'])
            || getenv('VERCEL') !== false
            || getenv('LAMBDA_TASK_ROOT') !== false;
    }
}
