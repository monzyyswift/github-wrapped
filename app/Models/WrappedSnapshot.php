<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Stores cached GitHub Wrapped summary payloads per username and year.
 */
class WrappedSnapshot extends Model
{
    protected $fillable = [
        'username',
        'year',
        'payload',
        'fetched_at',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'payload' => 'array',
            'fetched_at' => 'datetime',
        ];
    }
}
