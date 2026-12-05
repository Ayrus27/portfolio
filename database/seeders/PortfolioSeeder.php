<?php

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\Certificate;
use App\Models\Project;
use App\Support\PortfolioSeedData;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;

class PortfolioSeeder extends Seeder
{
    /**
     * Seed verified projects, certificates, and achievements provided by the owner.
     */
    public function run(): void
    {
        foreach (PortfolioSeedData::projects() as $project) {
            Project::query()->updateOrCreate(
                ['slug' => $project['slug']],
                Arr::except($project, ['id']),
            );
        }

        foreach (PortfolioSeedData::certificates() as $certificate) {
            Certificate::query()->updateOrCreate(
                ['title' => $certificate['title']],
                Arr::except($certificate, ['id']),
            );
        }

        foreach (PortfolioSeedData::achievements() as $achievement) {
            Achievement::query()->updateOrCreate(
                ['title' => $achievement['title']],
                Arr::except($achievement, ['id']),
            );
        }
    }
}
