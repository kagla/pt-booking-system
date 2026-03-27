import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';

export default function My({ bookings, membership }) {
    const { flash } = usePage().props;

    const handleCancel = (id) => {
        if (confirm('이 예약을 취소하시겠습니까?')) {
            router.delete(route('bookings.cancel', id));
        }
    };

    const statusColors = {
        reserved: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        cancelled: 'bg-gray-100 text-gray-800',
        no_show: 'bg-red-100 text-red-800',
    };

    const statusLabels = {
        reserved: '예약됨',
        completed: '완료',
        cancelled: '취소됨',
        no_show: '노쇼',
    };

    const canCancel = (booking) => {
        if (booking.status !== 'reserved') return false;
        const slotDate = booking.slot?.slot_date?.split('T')[0];
        const slotTime = booking.slot?.start_time;
        if (!slotDate || !slotTime) return false;
        const slotDateTime = new Date(`${slotDate}T${slotTime}`);
        return slotDateTime > new Date();
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">내 예약</h2>}
        >
            <Head title="내 예약" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">{flash.error}</div>
                    )}

                    {/* Membership info */}
                    {membership && (
                        <div className="mb-6 rounded-lg border border-indigo-200 bg-indigo-50 p-4">
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="font-semibold text-indigo-800">내 이용권</span>
                                <span className="text-sm text-indigo-700">
                                    잔여 <strong>{membership.remaining_sessions}</strong>/{membership.total_sessions}회
                                </span>
                                <span className="text-sm text-indigo-700">
                                    만료: {membership.expires_at?.split('T')[0]}
                                </span>
                            </div>
                        </div>
                    )}

                    {bookings.length === 0 ? (
                        <div className="rounded-lg bg-white p-8 text-center shadow">
                            <p className="text-gray-500">예약 내역이 없습니다.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bookings.map(booking => (
                                <div key={booking.id} className="rounded-lg bg-white p-4 shadow">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="font-medium">
                                                {booking.slot?.slot_date?.split('T')[0]}
                                            </span>
                                            <span className="text-sm text-gray-600">
                                                {booking.slot?.start_time?.substring(0, 5)} - {booking.slot?.end_time?.substring(0, 5)}
                                            </span>
                                            <span className={`rounded-full px-2 py-0.5 text-xs ${statusColors[booking.status]}`}>
                                                {statusLabels[booking.status]}
                                            </span>
                                            {booking.attended && (
                                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">출석완료</span>
                                            )}
                                        </div>
                                        {canCancel(booking) && (
                                            <button onClick={() => handleCancel(booking.id)}
                                                className="rounded bg-red-100 px-3 py-1 text-sm text-red-700 hover:bg-red-200">
                                                취소
                                            </button>
                                        )}
                                    </div>

                                    {/* Comments from admin */}
                                    {booking.comments && booking.comments.length > 0 && (
                                        <div className="mt-3 border-t pt-3">
                                            <p className="mb-2 text-sm font-medium text-gray-700">운동 기록</p>
                                            {booking.comments.map(comment => (
                                                <div key={comment.id} className="mb-2 rounded bg-gray-50 p-3 text-sm">
                                                    <p className="whitespace-pre-wrap text-gray-800">{comment.content}</p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {comment.admin?.name} | {new Date(comment.created_at).toLocaleString('ko-KR')}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
