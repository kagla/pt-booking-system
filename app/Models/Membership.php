<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Membership extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'total_sessions', 'remaining_sessions',
        'starts_at', 'expires_at', 'is_active', 'memo',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'date',
            'expires_at' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function isValid(): bool
    {
        return $this->is_active
            && $this->expires_at->gte(now()->startOfDay())
            && $this->remaining_sessions > 0;
    }

    public function isExpired(): bool
    {
        return $this->expires_at->lt(now()->startOfDay());
    }
}
