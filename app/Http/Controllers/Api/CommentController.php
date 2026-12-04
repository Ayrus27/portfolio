<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Models\Comment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CommentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = 10;
        $paginator = Comment::query()
            ->where('is_visible', true)
            ->orderByDesc('id')
            ->paginate($perPage);

        $items = collect($paginator->items())
            ->map(fn (Comment $comment): array => $comment->toPublicArray())
            ->values()
            ->all();

        $latestId = (int) (Comment::query()
            ->where('is_visible', true)
            ->max('id') ?? 0);

        return response()->json([
            'data' => $items,
            'total' => $paginator->total(),
            'has_more' => $paginator->hasMorePages(),
            'next_page' => $paginator->hasMorePages() ? $paginator->currentPage() + 1 : null,
            'latest_id' => $latestId,
        ]);
    }

    public function store(StoreCommentRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $authorName = strip_tags(trim((string) $validated['author_name']));
        $body = strip_tags(trim((string) $validated['body']));

        if (mb_strlen($authorName) < 2) {
            throw ValidationException::withMessages([
                'author_name' => ['Nama pengirim tidak valid setelah pembersihan teks. Minimal 2 karakter.'],
            ]);
        }

        if (mb_strlen($body) < 3) {
            throw ValidationException::withMessages([
                'body' => ['Komentar tidak valid setelah pembersihan teks. Minimal 3 karakter.'],
            ]);
        }

        $avatarPath = null;
        if ($request->hasFile('avatar')) {
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
        }

        $comment = Comment::query()->create([
            'author_name' => $authorName,
            'body' => $body,
            'avatar_path' => $avatarPath,
            'is_owner' => false,
            'is_visible' => true,
            'ip_address' => $request->ip(),
        ]);

        $total = Comment::query()
            ->where('is_visible', true)
            ->count();

        return response()->json([
            'message' => 'Komentar Anda berhasil dipublikasikan.',
            'data' => $comment->toPublicArray(),
            'total' => $total,
        ], 201);
    }
}
