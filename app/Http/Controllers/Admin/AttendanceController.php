<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{
    public function checkIn($id)
    {
        $booking = Booking::with('membership')->findOrFail($id);

        DB::transaction(function () use ($booking) {
            $booking->update([
                'attended' => true,
                'status' => 'completed',
                'session_deducted' => true,
            ]);

            $booking->membership->decrement('remaining_sessions');
        });

        return back()->with('success', "{$booking->user->name} 출석 처리 완료. 잔여 {$booking->membership->fresh()->remaining_sessions}회");
    }

    public function noShow($id)
    {
        $booking = Booking::with('membership')->findOrFail($id);

        DB::transaction(function () use ($booking) {
            $booking->update([
                'status' => 'no_show',
                'session_deducted' => true,
            ]);

            $booking->membership->decrement('remaining_sessions');
        });

        return back()->with('success', "{$booking->user->name} 노쇼 처리 완료.");
    }

    public function undoCheckIn($id)
    {
        $booking = Booking::with('membership')->findOrFail($id);

        if (!$booking->session_deducted) {
            return back()->with('error', '차감된 횟수가 없습니다.');
        }

        DB::transaction(function () use ($booking) {
            $booking->update([
                'attended' => false,
                'status' => 'reserved',
                'session_deducted' => false,
            ]);

            $booking->membership->increment('remaining_sessions');
        });

        return back()->with('success', "{$booking->user->name} 출석 취소 완료. 잔여 {$booking->membership->fresh()->remaining_sessions}회");
    }
}
