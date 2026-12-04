<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Comment extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'author_name',
        'body',
        'avatar_path',
        'is_owner',
        'is_visible',
        'ip_address',
    ];

    /** @var list<string> */
    protected $appends = [
        'avatar_url',
    ];

    /** @var list<string> */
    protected $hidden = [
        'ip_address',
        'avatar_path',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_owner' => 'boolean',
            'is_visible' => 'boolean',
        ];
    }

    /**
     * @return Attribute<?string, never>
     */
    protected function avatarUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->avatar_path) {
                return null;
            }

            return Storage::disk('public')->url($this->avatar_path);
        });
    }

    /**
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
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'author_name' => $this->author_name,
            'body' => $this->body,
            'avatar_url' => $this->avatar_url,
            'is_owner' => $this->is_owner,
            'created_at' => $this->created_at?->toIso8601String(),
            'created_at_human' => $this->created_at?->locale('id')->diffForHumans() ?? 'Baru saja',
        ];
    }
}
