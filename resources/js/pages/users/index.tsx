import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Icon } from '@/components/icon';
import AppLayout from '@/layouts/app-layout';
import { index, store, update } from '@/routes/users';

type Option = { value: string; label: string };
type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    roleLabel: string;
    status: string;
    statusLabel: string;
    locale: string;
    timezone: string;
    emailVerified: boolean;
    lastLoginAt: string | null;
    createdAt: string | null;
};
type PageLink = { url: string | null; label: string; active: boolean };
type Props = {
    users: { data: UserRow[]; links: PageLink[]; total: number };
    filters: Record<string, string | number>;
    roles: Option[];
    statuses: Option[];
};
const control =
    'h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10';

export default function UsersIndex({ users, filters, roles, statuses }: Props) {
    const [inviteOpen, setInviteOpen] = useState(false);

    return (
        <AppLayout
            title="Pengguna"
            description="Kelola undangan, peran, status, dan akses akun secara terpusat."
            actions={
                <button
                    className="flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white"
                    onClick={() => setInviteOpen(true)}
                >
                    <Icon name="plus" size={18} />
                    Undang pengguna
                </button>
            }
        >
            <Head title="Pengguna" />
            <Form
                {...index.form()}
                className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px_auto]"
            >
                <input
                    className={control}
                    defaultValue={String(filters.search ?? '')}
                    name="search"
                    placeholder="Cari nama atau email..."
                />
                <select
                    className={control}
                    defaultValue={String(filters.role ?? '')}
                    name="role"
                >
                    <option value="">Semua peran</option>
                    {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                    ))}
                </select>
                <select
                    className={control}
                    defaultValue={String(filters.status ?? '')}
                    name="status"
                >
                    <option value="">Semua status</option>
                    {statuses.map((status) => (
                        <option key={status.value} value={status.value}>
                            {status.label}
                        </option>
                    ))}
                </select>
                <button className="min-h-11 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white">
                    Terapkan
                </button>
            </Form>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs tracking-wider text-slate-500 uppercase">
                            <tr>
                                {[
                                    'Pengguna',
                                    'Peran',
                                    'Status',
                                    'Verifikasi',
                                    'Login terakhir',
                                    'Aksi',
                                ].map((label) => (
                                    <th
                                        className="px-5 py-4 font-bold"
                                        key={label}
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.data.map((user) => (
                                <UserTableRow
                                    key={user.id}
                                    roles={roles}
                                    statuses={statuses}
                                    user={user}
                                />
                            ))}
                            {users.data.length === 0 && (
                                <tr>
                                    <td
                                        className="px-5 py-14 text-center text-slate-500"
                                        colSpan={6}
                                    >
                                        Tidak ada pengguna yang cocok dengan
                                        filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
                    <p className="text-sm text-slate-500">
                        {users.total} pengguna
                    </p>
                    <div className="flex gap-1">
                        {users.links.map((link, i) => (
                            <button
                                className={`min-h-10 min-w-10 rounded-lg px-3 text-sm ${link.active ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-600 disabled:opacity-40'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                disabled={!link.url}
                                key={i}
                                onClick={() => link.url && router.get(link.url)}
                            />
                        ))}
                    </div>
                </div>
            </div>
            {inviteOpen && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-bold">
                                    Undang pengguna
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Pengguna menerima tautan untuk mengatur kata
                                    sandi.
                                </p>
                            </div>
                            <button
                                aria-label="Tutup"
                                className="size-11 rounded-xl hover:bg-slate-100"
                                onClick={() => setInviteOpen(false)}
                            >
                                <Icon name="x" />
                            </button>
                        </div>
                        <Form
                            {...store.form()}
                            className="mt-6 grid gap-4"
                            onSuccess={() => setInviteOpen(false)}
                            resetOnSuccess
                        >
                            {({ errors, processing }) => (
                                <>
                                    {[
                                        ['name', 'Nama lengkap', 'text'],
                                        ['email', 'Email organisasi', 'email'],
                                    ].map(([name, label, type]) => (
                                        <label
                                            className="grid gap-2 text-sm font-semibold"
                                            key={name}
                                        >
                                            {label}
                                            <input
                                                className={control}
                                                name={name}
                                                required
                                                type={type}
                                            />
                                            {errors[name] && (
                                                <span className="font-normal text-red-600">
                                                    {errors[name]}
                                                </span>
                                            )}
                                        </label>
                                    ))}
                                    <label className="grid gap-2 text-sm font-semibold">
                                        Peran
                                        <select
                                            className={control}
                                            name="role"
                                            required
                                        >
                                            {roles
                                                .filter(
                                                    (role) =>
                                                        role.value !==
                                                        'super_admin',
                                                )
                                                .map((role) => (
                                                    <option
                                                        key={role.value}
                                                        value={role.value}
                                                    >
                                                        {role.label}
                                                    </option>
                                                ))}
                                        </select>
                                        {errors.role && (
                                            <span className="font-normal text-red-600">
                                                {errors.role}
                                            </span>
                                        )}
                                    </label>
                                    <button
                                        className="mt-2 h-12 rounded-xl bg-blue-600 font-bold text-white disabled:opacity-60"
                                        disabled={processing}
                                    >
                                        Kirim undangan
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
function UserTableRow({
    user,
    roles,
    statuses,
}: {
    user: UserRow;
    roles: Option[];
    statuses: Option[];
}) {
    return (
        <tr className="align-top hover:bg-slate-50/70">
            <td className="px-5 py-4">
                <p className="font-bold text-slate-900">{user.name}</p>
                <p className="mt-1 text-xs text-slate-500">{user.email}</p>
            </td>
            <td className="px-5 py-4" colSpan={5}>
                <Form
                    {...update.form(user.id)}
                    className="grid grid-cols-[150px_150px_120px_170px_1fr] items-center gap-3"
                >
                    {({ processing, errors }) => (
                        <>
                            <input
                                name="name"
                                type="hidden"
                                value={user.name}
                            />
                            <input
                                name="locale"
                                type="hidden"
                                value={user.locale}
                            />
                            <input
                                name="timezone"
                                type="hidden"
                                value={user.timezone}
                            />
                            <select
                                className={control}
                                defaultValue={user.role}
                                name="role"
                            >
                                {roles.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={control}
                                defaultValue={user.status}
                                name="status"
                            >
                                {statuses.map((status) => (
                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                            <span
                                className={`rounded-full px-2.5 py-1 text-center text-xs font-bold ${user.emailVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}
                            >
                                {user.emailVerified
                                    ? 'Terverifikasi'
                                    : 'Menunggu'}
                            </span>
                            <span className="text-xs text-slate-500">
                                {user.lastLoginAt
                                    ? new Date(user.lastLoginAt).toLocaleString(
                                          'id-ID',
                                      )
                                    : 'Belum pernah'}
                            </span>
                            <button
                                className="min-h-10 justify-self-end rounded-lg border border-slate-300 px-3 font-bold text-slate-700 disabled:opacity-60"
                                disabled={processing}
                            >
                                Simpan
                            </button>
                            {(errors.role || errors.status) && (
                                <p className="col-span-5 text-xs text-red-600">
                                    {errors.role || errors.status}
                                </p>
                            )}
                        </>
                    )}
                </Form>
            </td>
        </tr>
    );
}
