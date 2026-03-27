import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Show({ member, memberships, bookings }) {
    const { flash } = usePage().props;

    const MembershipEditForm = ({ membership }) => {
        const editForm = useForm({
            remaining_sessions: membership.remaining_sessions,
            expires_at: membership.expires_at?.split('T')[0],
            is_active: membership.is_active,
            memo: membership.memo || '',
        });

        const handleUpdate = (e) => {
            e.preventDefault();
            editForm.put(route('admin.memberships.update', membership.id));
        };

        return (
            <form onSubmit={handleUpdate} className="mt-2 flex flex-wrap items-end gap-2">
                <div>
                    <label className="block text-xs text-gray-500">잔여</label>
                    <input type="number" min="0" value={editForm.data.remaining_sessions}
                        onChange={e => editForm.setData('remaining_sessions', e.target.value)}
                        className="w-20 rounded border-gray-300 text-sm" />
                </div>
                <div>
                    <label className="block text-xs text-gray-500">만료일</label>
                    <input type="date" value={editForm.data.expires_at}
                        onChange={e => editForm.setData('expires_at', e.target.value)}
                        className="rounded border-gray-300 text-sm" />
                </div>
                <div>
                    <label className="block text-xs text-gray-500">메모</label>
                    <input type="text" value={editForm.data.memo}
                        onChange={e => editForm.setData('memo', e.target.value)}
                        className="rounded border-gray-300 text-sm" />
                </div>
                <label className="flex items-center gap-1 text-sm">
                    <input type="checkbox" checked={editForm.data.is_active}
                        onChange={e => editForm.setData('is_active', e.target.checked)}
                        className="rounded border-gray-300 text-indigo-600" />
                    활성
                </label>
                <button type="submit" disabled={editForm.processing}
                    className="rounded bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700">수정</button>
            </form>
        );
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

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">{member.name} 회원 상세</h2>}
        >
            <Head title={`${member.name} 회원 상세`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
                    {flash?.success && (
                        <div className="rounded-md bg-green-50 p-4 text-sm text-green-700">{flash.success}</div>
                    )}

                    {/* Member info */}
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold">기본 정보</h3>
                        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div>
                                <dt className="text-sm text-gray-500">이름</dt>
                                <dd className="font-medium">{member.name}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">이메일</dt>
                                <dd className="font-medium">{member.email}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">연락처</dt>
                                <dd className="font-medium">{member.phone || '-'}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* Memberships */}
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold">이용권 이력</h3>
                        <div className="space-y-4">
                            {memberships.map(m => (
                                <div key={m.id} className={`rounded-lg border p-4 ${m.is_active ? 'border-indigo-200 bg-indigo-50' : 'border-gray-200'}`}>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="font-medium">{m.total_sessions}회권</span>
                                        <span className="text-sm text-gray-600">
                                            잔여 {m.remaining_sessions}/{m.total_sessions}회
                                        </span>
                                        <span className="text-sm text-gray-600">
                                            {m.starts_at?.split('T')[0]} ~ {m.expires_at?.split('T')[0]}
                                        </span>
                                        {m.is_active ? (
                                            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">활성</span>
                                        ) : (
                                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">비활성</span>
                                        )}
                                        {m.memo && <span className="text-sm text-gray-500">({m.memo})</span>}
                                    </div>
                                    <MembershipEditForm membership={m} />
                                </div>
                            ))}
                            {memberships.length === 0 && (
                                <p className="text-sm text-gray-500">이용권 이력이 없습니다.</p>
                            )}
                        </div>
                    </div>

                    {/* Booking history */}
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="mb-4 text-lg font-semibold">예약 이력 (최근 30건)</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">날짜</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">시간</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">상태</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">출석</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">리플</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {bookings.map(b => (
                                        <tr key={b.id}>
                                            <td className="px-4 py-2 text-sm">{b.slot?.slot_date?.split('T')[0]}</td>
                                            <td className="px-4 py-2 text-sm">
                                                {b.slot?.start_time?.substring(0, 5)} - {b.slot?.end_time?.substring(0, 5)}
                                            </td>
                                            <td className="px-4 py-2 text-sm">
                                                <span className={`rounded-full px-2 py-0.5 text-xs ${statusColors[b.status]}`}>
                                                    {statusLabels[b.status]}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2 text-sm">{b.attended ? 'O' : '-'}</td>
                                            <td className="px-4 py-2 text-sm">
                                                {b.comments?.length > 0 && (
                                                    <span className="text-indigo-600">{b.comments.length}개</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {bookings.length === 0 && (
                                <p className="py-4 text-center text-sm text-gray-500">예약 이력이 없습니다.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
