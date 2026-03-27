<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request, $bookingId)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $booking = Booking::findOrFail($bookingId);

        if ($booking->status !== 'completed') {
            return back()->with('error', '출석 완료된 예약에만 리플을 작성할 수 있습니다.');
        }

        Comment::create([
            'booking_id' => $booking->id,
            'admin_id' => auth()->id(),
            'content' => $request->content,
        ]);

        return back()->with('success', '운동 기록이 등록되었습니다.');
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $comment = Comment::findOrFail($id);
        $comment->update(['content' => $request->content]);

        return back()->with('success', '리플이 수정되었습니다.');
    }

    public function destroy($id)
    {
        $comment = Comment::findOrFail($id);
        $comment->delete();

        return back()->with('success', '리플이 삭제되었습니다.');
    }
}
