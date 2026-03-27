<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Slot extends Model
{
    use HasFactory;

    protected $fillable = [
        'slot_date', 'start_time', 'end_time', 'max_members', 'is_available',
    ];

    protected function casts(): array
    {
        return [
            'slot_date' => 'date',
            'is_available' => 'boolean',
        ];
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function activeBookings()
    {
        return $this->hasMany(Booking::class)->whereNotIn('status', ['cancelled']);
    }

    public function hasAvailability(): bool
    {
        return $this->is_available && $this->activeBookings()->count() < $this->max_members;
    }

    public function isPast(): bool
    {
        return $this->slot_date->lt(now()->startOfDay())
            || ($this->slot_date->isToday() && $this->start_time < now()->format('H:i:s'));
    }
}
