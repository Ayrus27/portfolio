<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Services\FirebasePortfolioRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CommentController extends Controller
{
    public function __construct(private readonly FirebasePortfolioRepository $repository)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $perPage = 10;
        $page = max(1, (int) $request->query('page', 1));
        $paginated = $this->repository->paginateVisibleComments($page, $perPage);

        return response()->json([
            'data' => $paginated['items'],
            'total' => $paginated['total'],
            'has_more' => $paginated['has_more'],
            'next_page' => $paginated['next_page'],
            'latest_id' => $paginated['latest_id'],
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

        $created = $this->repository->createComment([
            'author_name' => $authorName,
            'body' => $body,
            'avatar_path' => $avatarPath,
            'is_owner' => false,
            'is_visible' => true,
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Komentar Anda berhasil dipublikasikan.',
            'data' => $created['comment'],
            'total' => $created['total'],
        ], 201);
    }
}
