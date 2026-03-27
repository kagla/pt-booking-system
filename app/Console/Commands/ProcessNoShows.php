<?php

namespace App\Console\Commands;

use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

#[Signature('app:process-no-shows')]
#[Description('예약 시간이 지났는데 출석 처리가 안 된 예약을 자동으로 노쇼 처리합니다')]
class ProcessNoShows extends Command
{
    public function handle()
    {
        $count = 0;

        // 슬롯 종료 시간이 지난 reserved 상태의 예약을 찾음
        $bookings = Booking::where('status', 'reserved')
            ->where('session_deducted', false)
            ->with(['slot', 'membership'])
            ->get()
            ->filter(function ($booking) {
                $slotEnd = Carbon::parse(
                    $booking->slot->slot_date->toDateString() . ' ' . $booking->slot->end_time
                );
                return $slotEnd->lt(now());
            });

        foreach ($bookings as $booking) {
            DB::transaction(function () use ($booking) {
                $booking->update([
                    'status' => 'no_show',
                    'session_deducted' => true,
                ]);

                $booking->membership->decrement('remaining_sessions');
            });

            $count++;
        }

        $this->info("노쇼 처리 완료: {$count}건");

        return Command::SUCCESS;
    }
}
