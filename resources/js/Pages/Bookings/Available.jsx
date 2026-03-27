import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';

export default function Available({ slots, membership }) {
    const { flash } = usePage().props;

    const handleBook = (slotId) => {
        if (confirm('이 시간에 예약하시겠습니까?')) {
            router.post(route('bookings.store'), { slot_id: slotId });
        }
    };

    const sortedDates = Object.keys(slots).sort();

    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    const getDayName = (dateStr) => {
        const d = new Date(dateStr);
        return dayNames[d.getDay()];
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">예약하기</h2>}
        >
            <Head title="예약하기" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">{flash.error}</div>
                    )}

                    {/* Membership info */}
                    <div className={`mb-6 rounded-lg p-4 shadow ${membership ? 'bg-indigo-50 border border-indigo-200' : 'bg-red-50 border border-red-200'}`}>
                        {membership ? (
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="text-lg font-semibold text-indigo-800">내 이용권</span>
                                <span className="text-sm text-indigo-700">
                                    잔여 <strong>{membership.remaining_sessions}</strong>/{membership.total_sessions}회
                                </span>
                                <span className="text-sm text-indigo-700">
                                    기간: {membership.starts_at?.split('T')[0]} ~ {membership.expires_at?.split('T')[0]}
                                </span>
                            </div>
                        ) : (
                            <p className="text-red-700 font-medium">유효한 이용권이 없습니다. 관리자에게 문의하세요.</p>
                        )}
                    </div>

                    {/* Available slots */}
                    {sortedDates.length === 0 && (
                        <p className="text-center text-gray-500">예약 가능한 슬롯이 없습니다.</p>
                    )}

                    <div className="space-y-6">
                        {sortedDates.map(date => (
                            <div key={date}>
                                <h3 className="mb-3 text-lg font-semibold text-gray-800">
                                    {date} ({getDayName(date)})
                                </h3>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                                    {slots[date].map(slot => {
                                        const canBook = membership && !slot.is_full && !slot.already_booked && slot.in_membership_period;
                                        let bgColor = 'bg-green-50 border-green-300 hover:bg-green-100 cursor-pointer';
                                        let label = '예약 가능';

                                        if (slot.already_booked) {
                                            bgColor = 'bg-indigo-100 border-indigo-300';
                                            label = '내 예약';
                                        } else if (slot.is_full) {
                                            bgColor = 'bg-gray-100 border-gray-300';
                                            label = '만석';
                                        } else if (!membership) {
                                            bgColor = 'bg-gray-100 border-gray-300';
                                            label = '이용권 없음';
                                        } else if (!slot.in_membership_period) {
                                            bgColor = 'bg-yellow-50 border-yellow-300';
                                            label = '기간 외';
                                        }

                                        return (
                                            <button key={slot.id}
                                                onClick={() => canBook && handleBook(slot.id)}
                                                disabled={!canBook}
                                                className={`rounded-lg border p-3 text-center transition ${bgColor} disabled:cursor-not-allowed`}>
                                                <div className="text-sm font-semibold">
                                                    {slot.start_time?.substring(0, 5)} - {slot.end_time?.substring(0, 5)}
                                                </div>
                                                <div className="mt-1 text-xs text-gray-600">
                                                    {slot.booked_count}/{slot.max_members}
                                                </div>
                                                <div className="mt-1 text-xs font-medium">{label}</div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
