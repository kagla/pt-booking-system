<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Slot;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $view = $request->get('view', 'day');
        $date = Carbon::parse($request->get('date', Carbon::today()->toDateString()));

        switch ($view) {
            case 'week':
                $startDate = $date->copy()->startOfWeek();
                $endDate = $date->copy()->endOfWeek();
                break;
            case 'month':
                $startDate = $date->copy()->startOfMonth();
                $endDate = $date->copy()->endOfMonth();
                break;
            default: // day
                $startDate = $date->copy()->startOfDay();
                $endDate = $date->copy()->endOfDay();
                break;
        }

        $slots = Slot::whereBetween('slot_date', [$startDate->toDateString(), $endDate->toDateString()])
            ->with(['bookings' => function ($q) {
                $q->with(['user', 'comments.admin', 'membership']);
            }])
            ->orderBy('slot_date')
            ->orderBy('start_time')
            ->get();

        // Stats
        $totalSlots = $slots->count();
        $bookedSlots = $slots->filter(fn ($s) => $s->bookings->whereNotIn('status', ['cancelled'])->isNotEmpty())->count();
        $completedCount = $slots->flatMap->bookings->where('status', 'completed')->count();
        $noShowCount = $slots->flatMap->bookings->where('status', 'no_show')->count();
        $reservedCount = $slots->flatMap->bookings->where('status', 'reserved')->count();

        // Group by date for week/month view
        $groupedSlots = $slots->groupBy(fn ($s) => $s->slot_date->toDateString());

        // For month view: summary per date
        $dateSummary = [];
        foreach ($groupedSlots as $d => $daySlots) {
            $activeBookings = $daySlots->flatMap->bookings->whereNotIn('status', ['cancelled']);
            $dateSummary[$d] = [
                'total_slots' => $daySlots->count(),
                'booked' => $activeBookings->count(),
                'completed' => $activeBookings->where('status', 'completed')->count(),
            ];
        }

        return Inertia::render('Admin/Dashboard', [
            'view' => $view,
            'date' => $date->toDateString(),
            'startDate' => $startDate->toDateString(),
            'endDate' => $endDate->toDateString(),
            'slots' => $slots->values(),
            'groupedSlots' => $groupedSlots,
            'dateSummary' => $dateSummary,
            'stats' => [
                'totalSlots' => $totalSlots,
                'bookedSlots' => $bookedSlots,
                'completedCount' => $completedCount,
                'noShowCount' => $noShowCount,
                'reservedCount' => $reservedCount,
            ],
        ]);
    }
}
