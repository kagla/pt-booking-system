<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Inertia\Inertia;

class MemberController extends Controller
{
    public function index()
    {
        $members = User::where('role', 'member')
            ->with(['memberships' => function ($q) {
                $q->where('is_active', true)->latest();
            }])
            ->get()
            ->map(function ($member) {
                $activeMembership = $member->memberships
                    ->where('expires_at', '>=', now()->startOfDay())
                    ->where('remaining_sessions', '>', 0)
                    ->first();

                return [
                    'id' => $member->id,
                    'name' => $member->name,
                    'email' => $member->email,
                    'phone' => $member->phone,
                    'active_membership' => $activeMembership,
                    'memberships' => $member->memberships,
                ];
            });

        return Inertia::render('Admin/Members/Index', [
            'members' => $members,
        ]);
    }

    public function show($id)
    {
        $member = User::where('role', 'member')->findOrFail($id);
        $memberships = $member->memberships()->latest()->get();
        $bookings = $member->bookings()
            ->with(['slot', 'comments.admin'])
            ->latest()
            ->take(30)
            ->get();

        return Inertia::render('Admin/Members/Show', [
            'member' => $member,
            'memberships' => $memberships,
            'bookings' => $bookings,
        ]);
    }
}
