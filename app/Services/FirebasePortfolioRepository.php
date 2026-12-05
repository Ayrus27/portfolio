<?php

namespace App\Services;

use App\Support\PortfolioSeedData;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Kreait\Firebase\Contract\Database;
use Throwable;

class FirebasePortfolioRepository
{
    protected function database(): Database
    {
        return app('firebase.database');
    }

    /**
     * Read and decode an associative node from Firebase Realtime Database.
     *
     * @return array<int|string, mixed>
     */
    protected function readNode(string $path): array
    {
        $snapshot = $this->database()->getReference($path)->getSnapshot();
        $value = $snapshot->exists() ? $snapshot->getValue() : [];

        return is_array($value) ? $value : [];
    }

    /**
     * Read a Firebase node with safe fallback and stderr logging on transport or credential failures.
     *
     * @param callable(): array<int|string, mixed> $fallback
     * @return array<int|string, mixed>
     */
    protected function readNodeWithFallback(string $path, callable $fallback): array
    {
        try {
            return $this->readNode($path);
        } catch (Throwable $exception) {
            Log::error("Gagal membaca node {$path} dari Firebase Realtime Database.", [
                'exception' => $exception::class,
                'message' => $exception->getMessage(),
            ]);

            return $fallback();
        }
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function getProjects(): array
    {
        $items = array_values(array_filter(
            $this->readNodeWithFallback('projects', static fn (): array => PortfolioSeedData::projects()),
            fn (mixed $item): bool => is_array($item) && isset($item['slug'], $item['title']),
        ));

        usort($items, static function (array $a, array $b): int {
            $sortCmp = ((int) ($a['sort_order'] ?? PHP_INT_MAX)) <=> ((int) ($b['sort_order'] ?? PHP_INT_MAX));
            if ($sortCmp !== 0) {
                return $sortCmp;
            }

            return ((int) ($a['id'] ?? PHP_INT_MAX)) <=> ((int) ($b['id'] ?? PHP_INT_MAX));
        });

        $result = [];
        foreach ($items as $index => $project) {
            $result[] = [
                'id' => (int) ($project['id'] ?? ($index + 1)),
                'slug' => (string) $project['slug'],
                'title' => (string) $project['title'],
                'category' => (string) ($project['category'] ?? ''),
                'summary' => (string) ($project['summary'] ?? ''),
                'description' => (string) ($project['description'] ?? ''),
                'features' => array_values(is_array($project['features'] ?? null) ? $project['features'] : []),
                'tech_stack' => array_values(is_array($project['tech_stack'] ?? null) ? $project['tech_stack'] : []),
                'team_members' => array_values(is_array($project['team_members'] ?? null) ? $project['team_members'] : []),
                'architecture_notes' => $project['architecture_notes'] ?? null,
                'thumbnail_variant' => (string) ($project['thumbnail_variant'] ?? 'iot-node'),
                'image_url' => $project['image_url'] ?? null,
                'live_url' => $project['live_url'] ?? null,
                'repo_url' => $project['repo_url'] ?? null,
                'year' => (string) ($project['year'] ?? ''),
                'is_featured' => (bool) ($project['is_featured'] ?? false),
            ];
        }

        return $result;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function getCertificates(): array
    {
        $items = array_values(array_filter(
            $this->readNodeWithFallback('certificates', static fn (): array => PortfolioSeedData::certificates()),
            fn (mixed $item): bool => is_array($item) && isset($item['title']),
        ));

        usort($items, static function (array $a, array $b): int {
            $sortCmp = ((int) ($a['sort_order'] ?? PHP_INT_MAX)) <=> ((int) ($b['sort_order'] ?? PHP_INT_MAX));
            if ($sortCmp !== 0) {
                return $sortCmp;
            }

            $aTs = ! empty($a['issued_at']) ? Carbon::parse((string) $a['issued_at'])->getTimestamp() : 0;
            $bTs = ! empty($b['issued_at']) ? Carbon::parse((string) $b['issued_at'])->getTimestamp() : 0;

            return $bTs <=> $aTs;
        });

        $result = [];
        foreach ($items as $index => $certificate) {
            $issuedAtFormatted = ! empty($certificate['issued_at'])
                ? Carbon::parse((string) $certificate['issued_at'])->format('M Y')
                : null;

            $result[] = [
                'id' => (int) ($certificate['id'] ?? ($index + 1)),
                'title' => (string) $certificate['title'],
                'issuer' => (string) ($certificate['issuer'] ?? ''),
                'issued_at' => $issuedAtFormatted,
                'credential_url' => $certificate['credential_url'] ?? null,
                'image_url' => $certificate['image_url'] ?? null,
            ];
        }

        return $result;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function getAchievements(): array
    {
        $items = array_values(array_filter(
            $this->readNodeWithFallback('achievements', static fn (): array => PortfolioSeedData::achievements()),
            fn (mixed $item): bool => is_array($item) && isset($item['title']),
        ));

        usort($items, static function (array $a, array $b): int {
            $sortCmp = ((int) ($a['sort_order'] ?? PHP_INT_MAX)) <=> ((int) ($b['sort_order'] ?? PHP_INT_MAX));
            if ($sortCmp !== 0) {
                return $sortCmp;
            }

            return ((int) ($b['year'] ?? 0)) <=> ((int) ($a['year'] ?? 0));
        });

        $result = [];
        foreach ($items as $index => $achievement) {
            $result[] = [
                'id' => (int) ($achievement['id'] ?? ($index + 1)),
                'title' => (string) $achievement['title'],
                'organizer' => (string) ($achievement['organizer'] ?? ''),
                'year' => (string) ($achievement['year'] ?? ''),
                'description' => $achievement['description'] ?? null,
                'credential_url' => $achievement['credential_url'] ?? null,
                'image_url' => $achievement['image_url'] ?? null,
            ];
        }

        return $result;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function getVisibleComments(): array
    {
        $rawComments = array_values(array_filter(
            $this->readNodeWithFallback('comments', static fn (): array => []),
            fn (mixed $item): bool => is_array($item) && ($item['is_visible'] ?? true) !== false,
        ));

        usort($rawComments, static function (array $a, array $b): int {
            return ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0));
        });

        return array_map(
            fn (array $comment): array => $this->formatPublicComment($comment),
            $rawComments,
        );
    }

    /**
     * @return array{
     *     items: list<array<string, mixed>>,
     *     total: int,
     *     has_more: bool,
     *     next_page: ?int,
     *     latest_id: int,
     * }
     */
    public function paginateVisibleComments(int $page = 1, int $perPage = 10): array
    {
        $page = max(1, $page);
        $perPage = max(1, $perPage);

        $all = $this->getVisibleComments();
        $total = count($all);
        $latestId = $total > 0 ? (int) $all[0]['id'] : 0;
        $offset = ($page - 1) * $perPage;
        $items = array_values(array_slice($all, $offset, $perPage));
        $hasMore = ($page * $perPage) < $total;

        return [
            'items' => $items,
            'total' => $total,
            'has_more' => $hasMore,
            'next_page' => $hasMore ? $page + 1 : null,
            'latest_id' => $latestId,
        ];
    }

    /**
     * @return array{
     *     items: list<array<string, mixed>>,
     *     total: int,
     * }
     */
    public function getVisibleCommentsAfter(int $afterId, int $limit = 25): array
    {
        $all = $this->getVisibleComments();
        $total = count($all);

        $newer = array_values(array_filter(
            $all,
            static fn (array $comment): bool => ((int) $comment['id']) > $afterId,
        ));

        usort($newer, static function (array $a, array $b): int {
            return ((int) $a['id']) <=> ((int) $b['id']);
        });

        return [
            'items' => array_values(array_slice($newer, 0, max(1, $limit))),
            'total' => $total,
        ];
    }

    /**
     * @param array<string, mixed> $attributes
     * @return array{
     *     comment: array<string, mixed>,
     *     raw: array<string, mixed>,
     *     total: int,
     * }
     */
    public function createComment(array $attributes): array
    {
        $existing = $this->readNode('comments');
        $database = $this->database();

        $counterSnapshot = $database->getReference('counters/comments')->getSnapshot();
        $counterVal = $counterSnapshot->exists() ? (int) $counterSnapshot->getValue() : 0;

        $maxExistingId = 0;
        foreach ($existing as $item) {
            if (is_array($item)) {
                $maxExistingId = max($maxExistingId, (int) ($item['id'] ?? 0));
            }
        }

        if (isset($attributes['id']) && (int) $attributes['id'] > 0) {
            $id = (int) $attributes['id'];
            $nextCounter = max($counterVal, $maxExistingId, $id);
        } else {
            $id = max($counterVal, $maxExistingId) + 1;
            $nextCounter = $id;
        }

        $createdAt = ! empty($attributes['created_at'])
            ? Carbon::parse((string) $attributes['created_at'])->toIso8601String()
            : now()->toIso8601String();

        $record = [
            'id' => $id,
            'author_name' => (string) ($attributes['author_name'] ?? ''),
            'body' => (string) ($attributes['body'] ?? ''),
            'avatar_path' => $attributes['avatar_path'] ?? null,
            'is_owner' => (bool) ($attributes['is_owner'] ?? false),
            'is_visible' => (bool) ($attributes['is_visible'] ?? true),
            'ip_address' => $attributes['ip_address'] ?? null,
            'created_at' => $createdAt,
        ];

        $database->getReference('counters/comments')->set($nextCounter);
        $database->getReference("comments/c_{$id}")->set($record);

        $existing["c_{$id}"] = $record;
        $visibleTotal = 0;
        foreach ($existing as $item) {
            if (is_array($item) && ($item['is_visible'] ?? true) !== false) {
                $visibleTotal++;
            }
        }

        return [
            'comment' => $this->formatPublicComment($record),
            'raw' => $record,
            'total' => $visibleTotal,
        ];
    }

    /**
     * @param array<string, mixed> $attributes
     * @return array<string, mixed>
     */
    public function createContactMessage(array $attributes): array
    {
        $existing = $this->readNode('contact_messages');
        $database = $this->database();

        $counterSnapshot = $database->getReference('counters/contact_messages')->getSnapshot();
        $counterVal = $counterSnapshot->exists() ? (int) $counterSnapshot->getValue() : 0;

        $maxExistingId = 0;
        foreach ($existing as $item) {
            if (is_array($item)) {
                $maxExistingId = max($maxExistingId, (int) ($item['id'] ?? 0));
            }
        }

        $id = max($counterVal, $maxExistingId) + 1;

        $record = [
            'id' => $id,
            'name' => (string) ($attributes['name'] ?? ''),
            'email' => (string) ($attributes['email'] ?? ''),
            'message' => (string) ($attributes['message'] ?? ''),
            'ip_address' => $attributes['ip_address'] ?? null,
            'user_agent' => $attributes['user_agent'] ?? null,
            'created_at' => now()->toIso8601String(),
        ];

        $database->getReference('counters/contact_messages')->set($id);
        $database->getReference("contact_messages/m_{$id}")->set($record);

        return $record;
    }

    /**
     * @param list<array<string, mixed>> $projects
     * @param list<array<string, mixed>> $certificates
     * @param list<array<string, mixed>> $achievements
     */
    public function seedCatalog(array $projects, array $certificates, array $achievements): void
    {
        $projectMap = [];
        foreach ($projects as $index => $project) {
            $slug = (string) $project['slug'];
            $projectMap[$slug] = [
                'id' => (int) ($project['id'] ?? ($index + 1)),
                'slug' => $slug,
                'title' => (string) $project['title'],
                'category' => (string) ($project['category'] ?? ''),
                'summary' => (string) ($project['summary'] ?? ''),
                'description' => (string) ($project['description'] ?? ''),
                'features' => array_values($project['features'] ?? []),
                'tech_stack' => array_values($project['tech_stack'] ?? []),
                'team_members' => is_array($project['team_members'] ?? null) ? array_values($project['team_members']) : null,
                'architecture_notes' => $project['architecture_notes'] ?? null,
                'thumbnail_variant' => (string) ($project['thumbnail_variant'] ?? 'iot-node'),
                'image_url' => $project['image_url'] ?? null,
                'live_url' => $project['live_url'] ?? null,
                'repo_url' => $project['repo_url'] ?? null,
                'year' => (string) ($project['year'] ?? ''),
                'is_featured' => (bool) ($project['is_featured'] ?? false),
                'sort_order' => (int) ($project['sort_order'] ?? ($index + 1)),
            ];
        }

        $certificateMap = [];
        foreach ($certificates as $index => $certificate) {
            $sortOrder = (int) ($certificate['sort_order'] ?? ($index + 1));
            $certificateMap["cert-{$sortOrder}"] = [
                'id' => (int) ($certificate['id'] ?? ($index + 1)),
                'title' => (string) $certificate['title'],
                'issuer' => (string) ($certificate['issuer'] ?? ''),
                'issued_at' => $certificate['issued_at'] ?? null,
                'credential_url' => $certificate['credential_url'] ?? null,
                'image_url' => $certificate['image_url'] ?? null,
                'sort_order' => $sortOrder,
            ];
        }

        $achievementMap = [];
        foreach ($achievements as $index => $achievement) {
            $sortOrder = (int) ($achievement['sort_order'] ?? ($index + 1));
            $achievementMap["ach-{$sortOrder}"] = [
                'id' => (int) ($achievement['id'] ?? ($index + 1)),
                'title' => (string) $achievement['title'],
                'organizer' => (string) ($achievement['organizer'] ?? ''),
                'year' => (string) ($achievement['year'] ?? ''),
                'description' => $achievement['description'] ?? null,
                'credential_url' => $achievement['credential_url'] ?? null,
                'image_url' => $achievement['image_url'] ?? null,
                'sort_order' => $sortOrder,
            ];
        }

        $database = $this->database();
        $database->getReference('projects')->set($projectMap);
        $database->getReference('certificates')->set($certificateMap);
        $database->getReference('achievements')->set($achievementMap);
    }

    /**
     * @param array<string, mixed> $comment
     * @return array{
     *     id: int,
     *     author_name: string,
     *     body: string,
     *     avatar_url: ?string,
     *     is_owner: bool,
     *     created_at: ?string,
     *     created_at_human: string,
     * }
     */
    protected function formatPublicComment(array $comment): array
    {
        $avatarPath = $comment['avatar_path'] ?? null;
        $avatarUrl = is_string($avatarPath) && $avatarPath !== ''
            ? Storage::disk('public')->url($avatarPath)
            : null;

        $createdAt = ! empty($comment['created_at'])
            ? Carbon::parse((string) $comment['created_at'])
            : null;

        return [
            'id' => (int) ($comment['id'] ?? 0),
            'author_name' => (string) ($comment['author_name'] ?? ''),
            'body' => (string) ($comment['body'] ?? ''),
            'avatar_url' => $avatarUrl,
            'is_owner' => (bool) ($comment['is_owner'] ?? false),
            'created_at' => $createdAt?->toIso8601String(),
            'created_at_human' => $createdAt?->locale('id')->diffForHumans() ?? 'Baru saja',
        ];
    }
}
