import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ slots: rawSlots, startDate, endDate, currentDate }) {
    // slots는 날짜별 그룹화된 객체. 각 날짜 값도 배열 보장
    const slots = {};
    if (rawSlots) {
        Object.keys(rawSlots).forEach(key => {
            slots[key] = Array.isArray(rawSlots[key]) ? rawSlots[key] : Object.values(rawSlots[key]);
        });
    }
    const { flash } = usePage().props;
    const [showForm, setShowForm] = useState(false);

    const form = useForm({
        start_date: currentDate,
        end_date: currentDate,
        start_time: '09:00',
        end_time: '18:00',
        max_members: 1,
        weekdays_only: true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('admin.slots.store'), {
            onSuccess: () => {
                setShowForm(false);
                form.reset();
            },
        });
    };

    const handleDelete = (id) => {
        if (confirm('이 슬롯을 삭제하시겠습니까?')) {
            router.delete(route('admin.slots.destroy', id));
        }
    };

    const handleToggle = (id) => {
        router.patch(route('admin.slots.toggle', id));
    };

    const navigateWeek = (direction) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + (direction * 7));
        router.get(route('admin.slots.index'), { date: date.toISOString().split('T')[0] });
    };

    const getDatesInRange = () => {
        const dates = [];
        const start = new Date(startDate);
        const end = new Date(endDate);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            dates.push(new Date(d).toISOString().split('T')[0]);
        }
        return dates;
    };

    const dayNames = ['월', '화', '수', '목', '금', '토', '일'];
    const dates = getDatesInRange();

    const timeOptions = [];
    for (let h = 6; h <= 22; h++) {
        timeOptions.push(`${String(h).padStart(2, '0')}:00`);
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">슬롯 관리</h2>}
        >
            <Head title="슬롯 관리" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">{flash.error}</div>
                    )}

                    {/* Week navigation */}
                    <div className="mb-4 flex items-center justify-between">
                        <button onClick={() => navigateWeek(-1)} className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300">
                            &larr; 이전 주
                        </button>
                        <span className="text-lg font-semibold">{startDate} ~ {endDate}</span>
                        <button onClick={() => navigateWeek(1)} className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300">
                            다음 주 &rarr;
                        </button>
                    </div>

                    {/* Add slot button */}
                    <div className="mb-4">
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                        >
                            {showForm ? '닫기' : '+ 슬롯 추가'}
                        </button>
                    </div>

                    {/* Slot creation form */}
                    {showForm && (
                        <div className="mb-6 rounded-lg bg-white p-6 shadow">
                            <h3 className="mb-4 text-lg font-semibold">슬롯 일괄 생성</h3>
                            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">시작 날짜</label>
                                    <input type="date" value={form.data.start_date}
                                        onChange={e => form.setData('start_date', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">종료 날짜</label>
                                    <input type="date" value={form.data.end_date}
                                        onChange={e => form.setData('end_date', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">시작 시간</label>
                                    <select value={form.data.start_time}
                                        onChange={e => form.setData('start_time', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                                        {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">종료 시간</label>
                                    <select value={form.data.end_time}
                                        onChange={e => form.setData('end_time', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                                        {timeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">최대 인원</label>
                                    <input type="number" min="1" value={form.data.max_members}
                                        onChange={e => form.setData('max_members', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div className="flex items-end">
                                    <label className="flex items-center">
                                        <input type="checkbox" checked={form.data.weekdays_only}
                                            onChange={e => form.setData('weekdays_only', e.target.checked)}
                                            className="rounded border-gray-300 text-indigo-600" />
                                        <span className="ml-2 text-sm text-gray-700">평일만</span>
                                    </label>
                                </div>
                                <div className="sm:col-span-2 lg:col-span-3">
                                    <button type="submit" disabled={form.processing}
                                        className="rounded-md bg-indigo-600 px-6 py-2 text-white hover:bg-indigo-700 disabled:opacity-50">
                                        생성
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Weekly slot view */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-7">
                        {dates.map((date, idx) => (
                            <div key={date} className="rounded-lg bg-white p-4 shadow">
                                <h4 className="mb-2 text-center font-semibold text-gray-800">
                                    {dayNames[idx]} <br />
                                    <span className="text-sm text-gray-500">{date}</span>
                                </h4>
                                <div className="space-y-2">
                                    {(slots[date] || []).map(slot => (
                                        <div key={slot.id}
                                            className={`rounded p-2 text-xs ${slot.is_available ? 'bg-green-50 border border-green-200' : 'bg-gray-100 border border-gray-200'}`}>
                                            <div className="font-medium">
                                                {slot.start_time?.substring(0, 5)} - {slot.end_time?.substring(0, 5)}
                                            </div>
                                            <div className="text-gray-600">
                                                {slot.active_bookings?.length || 0}/{slot.max_members} 예약
                                            </div>
                                            {slot.active_bookings?.map(b => (
                                                <div key={b.id} className="mt-1 text-indigo-600">{b.user?.name}</div>
                                            ))}
                                            <div className="mt-1 flex gap-1">
                                                <button onClick={() => handleToggle(slot.id)}
                                                    className={`rounded px-1.5 py-0.5 text-xs ${slot.is_available ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                                    {slot.is_available ? '비활성화' : '활성화'}
                                                </button>
                                                {(!slot.active_bookings || slot.active_bookings.length === 0) && (
                                                    <button onClick={() => handleDelete(slot.id)}
                                                        className="rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-700">
                                                        삭제
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    {(!slots[date] || slots[date].length === 0) && (
                                        <p className="text-center text-xs text-gray-400">슬롯 없음</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
