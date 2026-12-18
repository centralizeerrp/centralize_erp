<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScannerSession extends Model
{
    protected $fillable = ['token', 'user_id', 'context', 'expires_at'];

    protected $casts = [
        'expires_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function isExpired()
    {
        return $this->expires_at->isPast();
    }
}
