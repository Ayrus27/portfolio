<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'slug',
        'title',
        'category',
        'summary',
        'description',
        'features',
        'tech_stack',
        'team_members',
        'architecture_notes',
        'thumbnail_variant',
        'image_url',
        'live_url',
        'repo_url',
        'year',
        'is_featured',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'features' => 'array',
            'tech_stack' => 'array',
            'team_members' => 'array',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
