<?php

namespace Database\Seeders;

use App\Models\Membership;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class MemberSeeder extends Seeder
{
    public function run(): void
    {
        $member1 = User::create([
            'name' => '김철수',
            'email' => 'chulsoo@test.com',
            'password' => Hash::make('password'),
            'role' => 'member',
            'phone' => '010-1111-1111',
        ]);

        Membership::create([
            'user_id' => $member1->id,
            'total_sessions' => 10,
            'remaining_sessions' => 8,
            'starts_at' => Carbon::today(),
            'expires_at' => Carbon::today()->addDays(30),
            'is_active' => true,
        ]);

        $member2 = User::create([
            'name' => '이영희',
            'email' => 'younghee@test.com',
            'password' => Hash::make('password'),
            'role' => 'member',
            'phone' => '010-2222-2222',
        ]);

        Membership::create([
            'user_id' => $member2->id,
            'total_sessions' => 20,
            'remaining_sessions' => 15,
            'starts_at' => Carbon::today(),
            'expires_at' => Carbon::today()->addDays(60),
            'is_active' => true,
        ]);

        $member3 = User::create([
            'name' => '박지민',
            'email' => 'jimin@test.com',
            'password' => Hash::make('password'),
            'role' => 'member',
            'phone' => '010-3333-3333',
        ]);

        Membership::create([
            'user_id' => $member3->id,
            'total_sessions' => 10,
            'remaining_sessions' => 3,
            'starts_at' => Carbon::today()->subDays(37),
            'expires_at' => Carbon::today()->subDays(7),
            'is_active' => true,
            'memo' => '만료된 이용권',
        ]);
    }
}
