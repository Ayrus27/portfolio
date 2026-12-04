<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    /** @var list<string> */
    protected $fillable = [
        'title',
        'issuer',
        'issued_at',
        'credential_url',
        'image_url',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'issued_at' => 'date',
            'sort_order' => 'integer',
        ];
    }
}
