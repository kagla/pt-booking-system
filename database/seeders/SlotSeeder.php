<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Membership;
use App\Models\Slot;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class SlotSeeder extends Seeder
{
    public function run(): void
    {
        $startOfWeek = Carbon::now()->startOfWeek();

        for ($day = 0; $day < 5; $day++) {
            $date = $startOfWeek->copy()->addDays($day);

            for ($hour = 9; $hour < 18; $hour++) {
                Slot::create([
                    'slot_date' => $date->toDateString(),
                    'start_time' => sprintf('%02d:00', $hour),
                    'end_time' => sprintf('%02d:00', $hour + 1),
                    'max_members' => 1,
                    'is_available' => true,
                ]);
            }
        }

        // Add some dummy bookings
        $members = User::where('role', 'member')->get();
        $slots = Slot::where('slot_date', '>=', Carbon::today()->toDateString())->take(5)->get();

        foreach ($slots->take(3) as $i => $slot) {
            if (isset($members[$i])) {
                $membership = Membership::where('user_id', $members[$i]->id)->first();
                if ($membership) {
                    Booking::create([
                        'user_id' => $members[$i]->id,
                        'slot_id' => $slot->id,
                        'membership_id' => $membership->id,
                        'status' => 'reserved',
                    ]);
                }
            }
        }
    }
}
