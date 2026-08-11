import { Form, Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { index } from '@/routes/audit';
type EventRow = {
    id: string;
    action: string;
    actor: { name: string; email: string } | null;
    targetType: string | null;
    targetId: string | number | null;
    ipAddress: string | null;
    requestId: string | null;
    metadata: Record<string, unknown> | null;
    createdAt: string;
};
type Props = {
    events: {
        data: EventRow[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    filters: Record<string, string | number>;
    actors: Array<{ id: number; name: string; email: string }>;
    actions: string[];
};
const control =
    'h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10';
export default function AuditIndex({
    events,
    filters,
    actors,
    actions,
}: Props) {
    return (
        <AppLayout
            title="Audit Log"
            description="Jejak aktivitas autentikasi dan administrasi yang dapat ditelusuri."
        >
            <Head title="Audit Log" />
            <Form
                {...index.form()}
                className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:grid-cols-[1fr_220px_220px_160px_160px_auto]"
            >
                <input
                    className={control}
                    defaultValue={String(filters.search ?? '')}
                    name="search"
                    placeholder="Cari aksi, aktor, IP..."
                />
                <select
                    className={control}
                    defaultValue={String(filters.action ?? '')}
                    name="action"
                >
                    <option value="">Semua aksi</option>
                    {actions.map((action) => (
                        <option key={action}>{action}</option>
                    ))}
                </select>
                <select
                    className={control}
                    defaultValue={String(filters.actor_id ?? '')}
                    name="actor_id"
                >
                    <option value="">Semua aktor</option>
                    {actors.map((actor) => (
                        <option key={actor.id} value={actor.id}>
                            {actor.name}
                        </option>
                    ))}
                </select>
                <input
                    className={control}
                    defaultValue={String(filters.from ?? '')}
                    name="from"
                    type="date"
                />
                <input
                    className={control}
                    defaultValue={String(filters.to ?? '')}
                    name="to"
                    type="date"
                />
                <button className="rounded-xl bg-slate-950 px-4 font-bold text-white">
                    Terapkan
                </button>
            </Form>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs tracking-wider text-slate-500 uppercase">
                            <tr>
                                {[
                                    'Waktu',
                                    'Aksi',
                                    'Aktor',
                                    'Target',
                                    'Alamat IP',
                                    'Request ID',
                                ].map((label) => (
                                    <th className="px-5 py-4" key={label}>
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {events.data.map((event) => (
                                <tr
                                    className="hover:bg-slate-50"
                                    key={event.id}
                                >
                                    <td className="px-5 py-4 text-xs whitespace-nowrap text-slate-500">
                                        {new Date(
                                            event.createdAt,
                                        ).toLocaleString('id-ID')}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="rounded-lg bg-blue-50 px-2 py-1 font-mono text-xs font-bold text-blue-700">
                                            {event.action}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <p className="font-semibold">
                                            {event.actor?.name ??
                                                'Sistem/anonim'}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {event.actor?.email}
                                        </p>
                                    </td>
                                    <td className="px-5 py-4 text-slate-600">
                                        {event.targetType
                                            ? `${event.targetType} #${event.targetId}`
                                            : '—'}
                                    </td>
                                    <td className="px-5 py-4 font-mono text-xs">
                                        {event.ipAddress ?? '—'}
                                    </td>
                                    <td
                                        className="max-w-56 truncate px-5 py-4 font-mono text-xs text-slate-500"
                                        title={event.requestId ?? ''}
                                    >
                                        {event.requestId ?? '—'}
                                    </td>
                                </tr>
                            ))}
                            {events.data.length === 0 && (
                                <tr>
                                    <td
                                        className="px-5 py-14 text-center text-slate-500"
                                        colSpan={6}
                                    >
                                        Belum ada event yang cocok.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex justify-between gap-3 border-t border-slate-200 p-4">
                    <p className="text-sm text-slate-500">
                        {events.total} event
                    </p>
                    <div className="flex gap-1">
                        {events.links.map((link, i) => (
                            <button
                                className={`min-h-10 min-w-10 rounded-lg px-3 ${link.active ? 'bg-blue-600 text-white' : 'border border-slate-200'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                disabled={!link.url}
                                key={i}
                                onClick={() => link.url && router.get(link.url)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
