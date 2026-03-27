import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Dashboard({ view, date, startDate, endDate, slots: rawSlots, groupedSlots, dateSummary, stats }) {
    const { flash } = usePage().props;

    // Inertia가 배열을 객체로 변환할 수 있으므로 안전하게 배열로 변환
    const slots = Array.isArray(rawSlots) ? rawSlots : Object.values(rawSlots || {});

    const navigate = (newView, newDate) => {
        router.get(route('admin.dashboard'), { view: newView || view, date: newDate || date }, { preserveState: true });
    };

    const navigateDate = (direction) => {
        const d = new Date(date);
        if (view === 'day') d.setDate(d.getDate() + direction);
        else if (view === 'week') d.setDate(d.getDate() + direction * 7);
        else d.setMonth(d.getMonth() + direction);
        navigate(view, d.toISOString().split('T')[0]);
    };

    const statusColors = {
        reserved: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        cancelled: 'bg-gray-100 text-gray-800',
        no_show: 'bg-red-100 text-red-800',
    };

    const statusLabels = {
        reserved: '예약',
        completed: '완료',
        cancelled: '취소',
        no_show: '노쇼',
    };

    const handleCheckIn = (bookingId) => {
        router.patch(route('admin.attendance.checkin', bookingId));
    };

    const handleNoShow = (bookingId) => {
        router.patch(route('admin.attendance.noshow', bookingId));
    };

    const handleUndo = (bookingId) => {
        router.patch(route('admin.attendance.undo', bookingId));
    };

    const CommentSection = ({ booking }) => {
        const commentForm = useForm({ content: '' });

        const handleCommentSubmit = (e) => {
            e.preventDefault();
            commentForm.post(route('admin.comments.store', booking.id), {
                onSuccess: () => commentForm.reset(),
            });
        };

        const handleDeleteComment = (commentId) => {
            if (confirm('리플을 삭제하시겠습니까?')) {
                router.delete(route('admin.comments.destroy', commentId));
            }
        };

        return (
            <div className="mt-2 border-t pt-2">
                {booking.comments?.map(c => (
                    <div key={c.id} className="mb-1 flex items-start justify-between rounded bg-gray-50 p-2 text-xs">
                        <div>
                            <p className="whitespace-pre-wrap text-gray-800">{c.content}</p>
                            <p className="mt-0.5 text-gray-400">{c.admin?.name} | {new Date(c.created_at).toLocaleString('ko-KR')}</p>
                        </div>
                        <button onClick={() => handleDeleteComment(c.id)} className="ml-2 text-red-500 hover:text-red-700">X</button>
                    </div>
                ))}
                {booking.status === 'completed' && (
                    <form onSubmit={handleCommentSubmit} className="mt-1 flex gap-2">
                        <input type="text" value={commentForm.data.content}
                            onChange={e => commentForm.setData('content', e.target.value)}
                            placeholder="운동 기록 입력..."
                            className="flex-1 rounded border-gray-300 text-xs" />
                        <button type="submit" disabled={commentForm.processing || !commentForm.data.content}
                            className="rounded bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-700 disabled:opacity-50">
                            등록
                        </button>
                    </form>
                )}
            </div>
        );
    };

    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];

    // Month calendar helper
    const getMonthDays = () => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = d.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = [];
        for (let i = 0; i < firstDay; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            days.push(dateStr);
        }
        return days;
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">대시보드</h2>}
        >
            <Head title="관리자 대시보드" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">{flash.error}</div>
                    )}

                    {/* Stats */}
                    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
                        <div className="rounded-lg bg-white p-4 shadow text-center">
                            <div className="text-2xl font-bold text-gray-800">{stats.totalSlots}</div>
                            <div className="text-sm text-gray-500">총 슬롯</div>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow text-center">
                            <div className="text-2xl font-bold text-blue-600">{stats.reservedCount}</div>
                            <div className="text-sm text-gray-500">예약</div>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow text-center">
                            <div className="text-2xl font-bold text-green-600">{stats.completedCount}</div>
                            <div className="text-sm text-gray-500">출석</div>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow text-center">
                            <div className="text-2xl font-bold text-red-600">{stats.noShowCount}</div>
                            <div className="text-sm text-gray-500">노쇼</div>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow text-center">
                            <div className="text-2xl font-bold text-indigo-600">
                                {stats.bookedSlots > 0 ? Math.round((stats.completedCount / stats.bookedSlots) * 100) : 0}%
                            </div>
                            <div className="text-sm text-gray-500">출석률</div>
                        </div>
                    </div>

                    {/* View tabs + date nav */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex gap-1">
                            {['day', 'week', 'month'].map(v => (
                                <button key={v} onClick={() => navigate(v, date)}
                                    className={`rounded px-4 py-2 text-sm font-medium ${view === v ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                                    {v === 'day' ? '일별' : v === 'week' ? '주별' : '월별'}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => navigateDate(-1)} className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300">&larr;</button>
                            <span className="font-medium">{startDate}{startDate !== endDate ? ` ~ ${endDate}` : ''}</span>
                            <button onClick={() => navigateDate(1)} className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300">&rarr;</button>
                            <button onClick={() => navigate(view, new Date().toISOString().split('T')[0])}
                                className="rounded bg-indigo-100 px-3 py-1 text-indigo-700 hover:bg-indigo-200">오늘</button>
                        </div>
                    </div>

                    {/* Day View */}
                    {view === 'day' && (
                        <div className="space-y-3">
                            {slots.length === 0 && <p className="text-center text-gray-500">슬롯이 없습니다.</p>}
                            {slots.map(slot => (
                                <div key={slot.id} className="rounded-lg bg-white p-4 shadow">
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-semibold">
                                            {slot.start_time?.substring(0, 5)} - {slot.end_time?.substring(0, 5)}
                                        </span>
                                        {!slot.is_available && (
                                            <span className="rounded bg-gray-200 px-2 py-0.5 text-xs text-gray-600">비활성</span>
                                        )}
                                    </div>
                                    {slot.bookings?.filter(b => b.status !== 'cancelled').length === 0 ? (
                                        <p className="mt-2 text-sm text-gray-400">빈 슬롯</p>
                                    ) : (
                                        slot.bookings?.filter(b => b.status !== 'cancelled').map(booking => (
                                            <div key={booking.id} className="mt-3 rounded border p-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-medium">{booking.user?.name}</span>
                                                    <span className={`rounded-full px-2 py-0.5 text-xs ${statusColors[booking.status]}`}>
                                                        {statusLabels[booking.status]}
                                                    </span>
                                                    {booking.membership && (
                                                        <span className="text-xs text-gray-500">
                                                            잔여 {booking.membership.remaining_sessions}/{booking.membership.total_sessions}회
                                                        </span>
                                                    )}

                                                    {booking.status === 'reserved' && (
                                                        <div className="ml-auto flex gap-1">
                                                            <button onClick={() => handleCheckIn(booking.id)}
                                                                className="rounded bg-green-500 px-3 py-1 text-xs text-white hover:bg-green-600">출석</button>
                                                            <button onClick={() => handleNoShow(booking.id)}
                                                                className="rounded bg-red-500 px-3 py-1 text-xs text-white hover:bg-red-600">노쇼</button>
                                                        </div>
                                                    )}
                                                    {(booking.status === 'completed' || booking.status === 'no_show') && (
                                                        <button onClick={() => handleUndo(booking.id)}
                                                            className="ml-auto rounded bg-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-400">되돌리기</button>
                                                    )}
                                                </div>
                                                <CommentSection booking={booking} />
                                            </div>
                                        ))
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Week View */}
                    {view === 'week' && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-7">
                            {Object.keys(groupedSlots).sort().map(d => {
                                const summary = dateSummary[d] || { total_slots: 0, booked: 0, completed: 0 };
                                const dayOfWeek = dayNames[new Date(d).getDay()];
                                return (
                                    <div key={d} className="rounded-lg bg-white p-4 shadow cursor-pointer hover:ring-2 hover:ring-indigo-300"
                                        onClick={() => navigate('day', d)}>
                                        <h4 className="text-center font-semibold">{dayOfWeek}</h4>
                                        <p className="text-center text-sm text-gray-500">{d}</p>
                                        <div className="mt-3 space-y-1 text-center text-sm">
                                            <div>슬롯 {summary.total_slots}개</div>
                                            <div className="text-blue-600">예약 {summary.booked}건</div>
                                            <div className="text-green-600">출석 {summary.completed}건</div>
                                        </div>
                                    </div>
                                );
                            })}
                            {Object.keys(groupedSlots).length === 0 && (
                                <p className="col-span-7 text-center text-gray-500">이 주에 슬롯이 없습니다.</p>
                            )}
                        </div>
                    )}

                    {/* Month View */}
                    {view === 'month' && (
                        <div className="rounded-lg bg-white p-4 shadow">
                            <div className="grid grid-cols-7 gap-1">
                                {dayNames.map(d => (
                                    <div key={d} className="py-2 text-center text-sm font-medium text-gray-500">{d}</div>
                                ))}
                                {getMonthDays().map((d, idx) => (
                                    <div key={idx}
                                        className={`min-h-[80px] rounded border p-1 text-xs ${d ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                                        onClick={() => d && navigate('day', d)}>
                                        {d && (
                                            <>
                                                <div className="font-medium">{parseInt(d.split('-')[2])}</div>
                                                {dateSummary[d] && (
                                                    <div className="mt-1">
                                                        <div className="text-blue-600">예약 {dateSummary[d].booked}/{dateSummary[d].total_slots}</div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
