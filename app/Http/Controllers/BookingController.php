<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Membership;
use App\Models\Slot;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        $activeMembership = Membership::where('user_id', $user->id)
            ->where('is_active', true)
            ->where('expires_at', '>=', now()->toDateString())
            ->where('remaining_sessions', '>', 0)
            ->first();

        $slots = Slot::where('slot_date', '>=', Carbon::today()->toDateString())
            ->where('is_available', true)
            ->withCount(['activeBookings'])
            ->with(['activeBookings' => function ($q) use ($user) {
                $q->where('user_id', $user->id);
            }])
            ->orderBy('slot_date')
            ->orderBy('start_time')
            ->get()
            ->map(function ($slot) use ($activeMembership) {
                return [
                    'id' => $slot->id,
                    'slot_date' => $slot->slot_date->toDateString(),
                    'start_time' => $slot->start_time,
                    'end_time' => $slot->end_time,
                    'max_members' => $slot->max_members,
                    'booked_count' => $slot->active_bookings_count,
                    'is_full' => $slot->active_bookings_count >= $slot->max_members,
                    'already_booked' => $slot->activeBookings->isNotEmpty(),
                    'in_membership_period' => $activeMembership
                        ? ($slot->slot_date->gte($activeMembership->starts_at) && $slot->slot_date->lte($activeMembership->expires_at))
                        : false,
                ];
            });

        $groupedSlots = $slots->groupBy('slot_date');

        return Inertia::render('Bookings/Available', [
            'slots' => $groupedSlots,
            'membership' => $activeMembership,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'slot_id' => 'required|exists:slots,id',
        ]);

        $user = auth()->user();
        $slot = Slot::findOrFail($request->slot_id);

        // Check active membership
        $membership = Membership::where('user_id', $user->id)
            ->where('is_active', true)
            ->where('expires_at', '>=', now()->toDateString())
            ->where('remaining_sessions', '>', 0)
            ->first();

        if (!$membership) {
            return back()->with('error', '유효한 이용권이 없습니다.');
        }

        // Check membership period covers the slot date
        if ($slot->slot_date->lt($membership->starts_at) || $slot->slot_date->gt($membership->expires_at)) {
            return back()->with('error', '이용권 기간 내의 슬롯만 예약할 수 있습니다.');
        }

        // Check slot availability
        if (!$slot->is_available) {
            return back()->with('error', '해당 슬롯은 예약할 수 없습니다.');
        }

        if ($slot->activeBookings()->count() >= $slot->max_members) {
            return back()->with('error', '해당 슬롯이 이미 만석입니다.');
        }

        // Check duplicate
        $exists = Booking::where('user_id', $user->id)
            ->where('slot_id', $slot->id)
            ->whereNotIn('status', ['cancelled'])
            ->exists();

        if ($exists) {
            return back()->with('error', '이미 예약한 슬롯입니다.');
        }

        Booking::create([
            'user_id' => $user->id,
            'slot_id' => $slot->id,
            'membership_id' => $membership->id,
            'status' => 'reserved',
        ]);

        return redirect()->route('bookings.my')->with('success', '예약이 완료되었습니다.');
    }

    public function myBookings()
    {
        $user = auth()->user();

        $bookings = Booking::where('user_id', $user->id)
            ->with(['slot', 'comments.admin', 'membership'])
            ->latest()
            ->get();

        $activeMembership = Membership::where('user_id', $user->id)
            ->where('is_active', true)
            ->where('expires_at', '>=', now()->toDateString())
            ->where('remaining_sessions', '>', 0)
            ->first();

        return Inertia::render('Bookings/My', [
            'bookings' => $bookings,
            'membership' => $activeMembership,
        ]);
    }

    public function cancel($id)
    {
        $user = auth()->user();
        $booking = Booking::where('user_id', $user->id)->findOrFail($id);

        if ($booking->status !== 'reserved') {
            return back()->with('error', '예약 상태가 아닌 건은 취소할 수 없습니다.');
        }

        $slot = $booking->slot;
        $slotDateTime = Carbon::parse($slot->slot_date->toDateString() . ' ' . $slot->start_time);

        if ($slotDateTime->isPast()) {
            return back()->with('error', '이미 시작된 수업은 취소할 수 없습니다.');
        }

        $booking->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        return back()->with('success', '예약이 취소되었습니다.');
    }
}
