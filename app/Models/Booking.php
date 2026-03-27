<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'slot_id', 'membership_id', 'status',
        'attended', 'session_deducted', 'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'attended' => 'boolean',
            'session_deducted' => 'boolean',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function slot()
    {
        return $this->belongsTo(Slot::class);
    }

    public function membership()
    {
        return $this->belongsTo(Membership::class);
    }

    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
}
