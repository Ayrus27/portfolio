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
        'architecture_notes',
        'thumbnail_variant',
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
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
