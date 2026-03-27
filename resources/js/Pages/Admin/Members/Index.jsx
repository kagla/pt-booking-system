import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ members }) {
    const { flash } = usePage().props;
    const [showForm, setShowForm] = useState(false);

    const form = useForm({
        user_id: '',
        total_sessions: 10,
        starts_at: new Date().toISOString().split('T')[0],
        expires_at: '',
        memo: '',
    });

    const presets = [
        { label: '10회/1개월', sessions: 10, months: 1 },
        { label: '20회/2개월', sessions: 20, months: 2 },
        { label: '30회/3개월', sessions: 30, months: 3 },
    ];

    const applyPreset = (preset) => {
        const start = new Date(form.data.starts_at || new Date());
        const end = new Date(start);
        end.setMonth(end.getMonth() + preset.months);
        form.setData({
            ...form.data,
            total_sessions: preset.sessions,
            expires_at: end.toISOString().split('T')[0],
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('admin.memberships.store'), {
            onSuccess: () => {
                setShowForm(false);
                form.reset();
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">회원 관리</h2>}
        >
            <Head title="회원 관리" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">{flash.success}</div>
                    )}

                    <div className="mb-4">
                        <button onClick={() => setShowForm(!showForm)}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                            {showForm ? '닫기' : '+ 이용권 발급'}
                        </button>
                    </div>

                    {showForm && (
                        <div className="mb-6 rounded-lg bg-white p-6 shadow">
                            <h3 className="mb-4 text-lg font-semibold">이용권 발급</h3>
                            <div className="mb-3 flex gap-2">
                                {presets.map(p => (
                                    <button key={p.label} type="button" onClick={() => applyPreset(p)}
                                        className="rounded bg-gray-100 px-3 py-1 text-sm hover:bg-gray-200">
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">회원 선택</label>
                                    <select value={form.data.user_id}
                                        onChange={e => form.setData('user_id', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                                        <option value="">-- 선택 --</option>
                                        {members.map(m => (
                                            <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
                                        ))}
                                    </select>
                                    {form.errors.user_id && <p className="mt-1 text-sm text-red-600">{form.errors.user_id}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">총 횟수</label>
                                    <input type="number" min="1" value={form.data.total_sessions}
                                        onChange={e => form.setData('total_sessions', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">시작일</label>
                                    <input type="date" value={form.data.starts_at}
                                        onChange={e => form.setData('starts_at', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">만료일</label>
                                    <input type="date" value={form.data.expires_at}
                                        onChange={e => form.setData('expires_at', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">메모</label>
                                    <input type="text" value={form.data.memo}
                                        onChange={e => form.setData('memo', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                </div>
                                <div className="sm:col-span-2">
                                    <button type="submit" disabled={form.processing}
                                        className="rounded-md bg-indigo-600 px-6 py-2 text-white hover:bg-indigo-700 disabled:opacity-50">
                                        발급
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="overflow-hidden rounded-lg bg-white shadow">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">이름</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">연락처</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">이용권</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">잔여/총</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">만료일</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {members.map(member => (
                                    <tr key={member.id}>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{member.name}</td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{member.phone || '-'}</td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm">
                                            {member.active_membership ? (
                                                <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">활성</span>
                                            ) : (
                                                <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-800">이용권 없음</span>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                            {member.active_membership
                                                ? `${member.active_membership.remaining_sessions}/${member.active_membership.total_sessions}`
                                                : '-'}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                            {member.active_membership?.expires_at?.split('T')[0] || '-'}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-sm">
                                            <Link href={route('admin.members.show', member.id)}
                                                className="text-indigo-600 hover:text-indigo-900">상세</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
