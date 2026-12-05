<?php

namespace App\Services;

class PortfolioPayloadService
{
    public function __construct(private readonly FirebasePortfolioRepository $repository)
    {
    }

    /**
     * Assemble public portfolio data and live Firebase metrics.
     *
     * @return array<string, mixed>
     */
    public function build(): array
    {
        $projects = $this->repository->getProjects();
        $certificates = $this->repository->getCertificates();
        $achievements = $this->repository->getAchievements();
        $comments = $this->repository->paginateVisibleComments(1, 10);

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
            'comments' => $comments,
        ];
    }
}
