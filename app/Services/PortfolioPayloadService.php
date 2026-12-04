<?php

namespace App\Services;

use App\Models\Achievement;
use App\Models\Certificate;
use App\Models\Comment;
use App\Models\Project;

class PortfolioPayloadService
{
    /**
     * Assemble public portfolio data and live database metrics.
     *
     * @return array<string, mixed>
     */
    public function build(): array
    {
        $projects = Project::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Project $project): array => [
                'id' => $project->id,
                'slug' => $project->slug,
                'title' => $project->title,
                'category' => $project->category,
                'summary' => $project->summary,
                'description' => $project->description,
                'features' => $project->features ?? [],
                'tech_stack' => $project->tech_stack ?? [],
                'architecture_notes' => $project->architecture_notes,
                'thumbnail_variant' => $project->thumbnail_variant,
                'live_url' => $project->live_url,
                'repo_url' => $project->repo_url,
                'year' => $project->year,
                'is_featured' => $project->is_featured,
            ])
            ->values()
            ->all();

        $certificates = Certificate::query()
            ->orderBy('sort_order')
            ->orderByDesc('issued_at')
            ->get()
            ->map(fn (Certificate $certificate): array => [
                'id' => $certificate->id,
                'title' => $certificate->title,
                'issuer' => $certificate->issuer,
                'issued_at' => $certificate->issued_at?->format('M Y'),
                'credential_url' => $certificate->credential_url,
                'image_url' => $certificate->image_url,
            ])
            ->values()
            ->all();

        $achievements = Achievement::query()
            ->orderBy('sort_order')
            ->orderByDesc('year')
            ->get()
            ->map(fn (Achievement $achievement): array => [
                'id' => $achievement->id,
                'title' => $achievement->title,
                'organizer' => $achievement->organizer,
                'year' => $achievement->year,
                'description' => $achievement->description,
                'credential_url' => $achievement->credential_url,
                'image_url' => $achievement->image_url,
            ])
            ->values()
            ->all();

        $initialCommentsQuery = Comment::query()
            ->where('is_visible', true)
            ->orderByDesc('id');

        $commentsTotal = (clone $initialCommentsQuery)->count();
        $initialComments = $initialCommentsQuery
            ->limit(10)
            ->get()
            ->map(fn (Comment $comment): array => $comment->toPublicArray())
            ->values()
            ->all();

        $latestCommentId = $initialComments[0]['id'] ?? 0;

        return [
            'brand' => config('ayrusdev.brand'),
            'logo_url' => config('ayrusdev.logo_url'),
            'logo_mark_url' => config('ayrusdev.logo_mark_url'),
            'owner' => config('ayrusdev.owner'),
            'social' => config('ayrusdev.social'),
            'spotify' => config('ayrusdev.spotify'),
            'education' => config('ayrusdev.education'),
            'experience' => config('ayrusdev.experience'),
            'tech_stack' => config('ayrusdev.tech_stack'),
            'stats' => [
                'projects_count' => count($projects),
                'certificates_count' => count($certificates),
                'achievements_count' => count($achievements),
            ],
            'projects' => $projects,
            'certificates' => $certificates,
            'achievements' => $achievements,
            'comments' => [
                'items' => $initialComments,
                'total' => $commentsTotal,
                'has_more' => $commentsTotal > count($initialComments),
                'next_page' => $commentsTotal > count($initialComments) ? 2 : null,
                'latest_id' => $latestCommentId,
            ],
        ];
    }
}
