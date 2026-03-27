<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Membership;
use Illuminate\Http\Request;

class MembershipController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'total_sessions' => 'required|integer|min:1',
            'starts_at' => 'required|date',
            'expires_at' => 'required|date|after:starts_at',
        ]);

        Membership::create([
            'user_id' => $request->user_id,
            'total_sessions' => $request->total_sessions,
            'remaining_sessions' => $request->total_sessions,
            'starts_at' => $request->starts_at,
            'expires_at' => $request->expires_at,
            'is_active' => true,
            'memo' => $request->memo,
        ]);

        return back()->with('success', '이용권이 발급되었습니다.');
    }

    public function update(Request $request, $id)
    {
        $membership = Membership::findOrFail($id);

        $request->validate([
            'remaining_sessions' => 'sometimes|integer|min:0',
            'expires_at' => 'sometimes|date',
            'is_active' => 'sometimes|boolean',
            'memo' => 'nullable|string',
        ]);

        $membership->update($request->only([
            'remaining_sessions', 'expires_at', 'is_active', 'memo',
        ]));

        return back()->with('success', '이용권이 수정되었습니다.');
    }
}
