<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Slot;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SlotController extends Controller
{
    public function index(Request $request)
    {
        $date = $request->get('date', Carbon::today()->toDateString());
        $startDate = Carbon::parse($date)->startOfWeek();
        $endDate = $startDate->copy()->endOfWeek();

        $slots = Slot::whereBetween('slot_date', [$startDate->toDateString(), $endDate->toDateString()])
            ->with(['activeBookings.user'])
            ->orderBy('slot_date')
            ->orderBy('start_time')
            ->get()
            ->groupBy(fn ($slot) => $slot->slot_date->toDateString());

        return Inertia::render('Admin/Slots/Index', [
            'slots' => $slots,
            'startDate' => $startDate->toDateString(),
            'endDate' => $endDate->toDateString(),
            'currentDate' => $date,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'start_time' => 'required',
            'end_time' => 'required',
            'max_members' => 'required|integer|min:1',
            'weekdays_only' => 'boolean',
        ]);

        $period = CarbonPeriod::create($request->start_date, $request->end_date);
        $created = 0;

        foreach ($period as $date) {
            if ($request->weekdays_only && $date->isWeekend()) {
                continue;
            }

            $startHour = (int) substr($request->start_time, 0, 2);
            $endHour = (int) substr($request->end_time, 0, 2);

            for ($hour = $startHour; $hour < $endHour; $hour++) {
                $st = sprintf('%02d:00', $hour);
                $et = sprintf('%02d:00', $hour + 1);

                $exists = Slot::where('slot_date', $date->toDateString())
                    ->where('start_time', $st)
                    ->exists();

                if (!$exists) {
                    Slot::create([
                        'slot_date' => $date->toDateString(),
                        'start_time' => $st,
                        'end_time' => $et,
                        'max_members' => $request->max_members,
                        'is_available' => true,
                    ]);
                    $created++;
                }
            }
        }

        return back()->with('success', "{$created}개의 슬롯이 생성되었습니다.");
    }

    public function destroy($id)
    {
        $slot = Slot::findOrFail($id);

        if ($slot->activeBookings()->count() > 0) {
            return back()->with('error', '예약이 있는 슬롯은 삭제할 수 없습니다.');
        }

        $slot->delete();

        return back()->with('success', '슬롯이 삭제되었습니다.');
    }

    public function toggleAvailability($id)
    {
        $slot = Slot::findOrFail($id);
        $slot->update(['is_available' => !$slot->is_available]);

        return back()->with('success', '슬롯 상태가 변경되었습니다.');
    }
}
