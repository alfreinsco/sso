import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { usePasskeyRegister } from '@laravel/passkeys/react';
import { useState } from 'react';
import { Icon } from '@/components/icon';
import AppLayout from '@/layouts/app-layout';
import { destroy as destroyPasskey } from '@/routes/passkey';
import { destroy as destroySession } from '@/routes/security/sessions';
import {
    confirm,
    disable,
    enable,
    qrCode,
    recoveryCodes,
} from '@/routes/two-factor';
import { update as updatePassword } from '@/routes/user-password';
import { update as updateProfile } from '@/routes/user-profile-information';
import type { Auth } from '@/types';

type Passkey = {
    id: number;
    name: string;
    lastUsedAt: string | null;
    createdAt: string | null;
};
type Session = {
    id: string;
    ipAddress: string | null;
    userAgent: string | null;
    lastActiveAt: string;
    current: boolean;
};
type Props = {
    security: {
        twoFactorEnabled: boolean;
        twoFactorConfirmed: boolean;
        passkeys: Passkey[];
        sessions: Session[];
    };
};
const input =
    'h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10';
export default function SecurityIndex({ security }: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [passkeyName, setPasskeyName] = useState('Perangkat utama');
    const [qr, setQr] = useState<string | null>(null);
    const [codes, setCodes] = useState<string[]>([]);
    const passkey = usePasskeyRegister({
        onSuccess: () => router.reload({ only: ['security'] }),
    });
    async function loadTwoFactor() {
        const [qrResponse, codesResponse] = await Promise.all([
            fetch(qrCode.url(), { headers: { Accept: 'application/json' } }),
            fetch(recoveryCodes.url(), {
                headers: { Accept: 'application/json' },
            }),
        ]);
        const qrData = (await qrResponse.json()) as { svg: string };
        const codeData = (await codesResponse.json()) as string[];
        setQr(qrData.svg);
        setCodes(codeData);
    }

    return (
        <AppLayout
            title="Keamanan Akun"
            description="Kelola profil, kata sandi, MFA, passkeys, dan sesi aktif."
        >
            <Head title="Keamanan Akun" />
            <div className="grid gap-6 xl:grid-cols-2">
                <Card
                    title="Profil akun"
                    description="Informasi identitas yang dibagikan melalui OpenID Connect."
                >
                    <Form {...updateProfile.form()} className="grid gap-4">
                        {({ errors, processing }) => (
                            <>
                                <label className="grid gap-2 text-sm font-semibold">
                                    Nama
                                    <input
                                        className={input}
                                        defaultValue={auth.user.name}
                                        name="name"
                                        required
                                    />
                                    {errors.name && (
                                        <span className="font-normal text-red-600">
                                            {errors.name}
                                        </span>
                                    )}
                                </label>
                                <label className="grid gap-2 text-sm font-semibold">
                                    Email
                                    <input
                                        className={input}
                                        defaultValue={auth.user.email}
                                        name="email"
                                        required
                                        type="email"
                                    />
                                    {errors.email && (
                                        <span className="font-normal text-red-600">
                                            {errors.email}
                                        </span>
                                    )}
                                </label>
                                <button
                                    className="h-11 rounded-xl bg-blue-600 font-bold text-white disabled:opacity-60"
                                    disabled={processing}
                                >
                                    Simpan profil
                                </button>
                            </>
                        )}
                    </Form>
                </Card>
                <Card
                    title="Kata sandi"
                    description="Ganti kata sandi dan cabut risiko dari kredensial lama."
                >
                    <Form
                        {...updatePassword.form()}
                        className="grid gap-4"
                        resetOnSuccess
                    >
                        {({ errors, processing }) => (
                            <>
                                {[
                                    ['current_password', 'Kata sandi saat ini'],
                                    ['password', 'Kata sandi baru'],
                                    [
                                        'password_confirmation',
                                        'Konfirmasi kata sandi',
                                    ],
                                ].map(([name, label]) => (
                                    <label
                                        className="grid gap-2 text-sm font-semibold"
                                        key={name}
                                    >
                                        {label}
                                        <input
                                            className={input}
                                            name={name}
                                            required
                                            type="password"
                                        />
                                        {errors[name] && (
                                            <span className="font-normal text-red-600">
                                                {errors[name]}
                                            </span>
                                        )}
                                    </label>
                                ))}
                                <button
                                    className="h-11 rounded-xl bg-slate-950 font-bold text-white disabled:opacity-60"
                                    disabled={processing}
                                >
                                    Perbarui kata sandi
                                </button>
                            </>
                        )}
                    </Form>
                </Card>
                <Card
                    title="Autentikasi dua faktor"
                    description="Tambahkan kode TOTP sebagai lapisan perlindungan kedua."
                >
                    {!security.twoFactorEnabled ? (
                        <Link
                            as="button"
                            className="min-h-11 rounded-xl bg-blue-600 px-4 font-bold text-white"
                            href={enable()}
                            method="post"
                        >
                            Aktifkan MFA
                        </Link>
                    ) : (
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                                <Icon name="check" size={17} />
                                {security.twoFactorConfirmed
                                    ? 'MFA aktif dan terkonfirmasi'
                                    : 'Menunggu konfirmasi kode'}
                            </div>
                            <button
                                className="min-h-11 rounded-xl border border-slate-300 px-4 font-bold"
                                onClick={loadTwoFactor}
                            >
                                Tampilkan QR & recovery codes
                            </button>
                            {qr && (
                                <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-[180px_1fr]">
                                    <div
                                        className="rounded-lg bg-white p-3"
                                        dangerouslySetInnerHTML={{ __html: qr }}
                                    />
                                    <div>
                                        <p className="text-sm font-bold">
                                            Recovery codes
                                        </p>
                                        <div className="mt-2 grid grid-cols-2 gap-2">
                                            {codes.map((code) => (
                                                <code
                                                    className="rounded bg-white p-2 text-xs"
                                                    key={code}
                                                >
                                                    {code}
                                                </code>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {!security.twoFactorConfirmed && (
                                <Form
                                    {...confirm.form()}
                                    className="flex gap-2"
                                >
                                    {({ errors }) => (
                                        <>
                                            <input
                                                className={input}
                                                inputMode="numeric"
                                                name="code"
                                                placeholder="6 digit kode"
                                                required
                                            />
                                            <button className="rounded-xl bg-blue-600 px-4 font-bold text-white">
                                                Konfirmasi
                                            </button>
                                            {errors.code && (
                                                <span className="text-sm text-red-600">
                                                    {errors.code}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </Form>
                            )}
                            <Link
                                as="button"
                                className="min-h-11 rounded-xl border border-red-200 px-4 font-bold text-red-600"
                                href={disable()}
                                method="delete"
                            >
                                Nonaktifkan MFA
                            </Link>
                        </div>
                    )}
                </Card>
                <Card
                    title="Passkeys"
                    description="Masuk tanpa kata sandi menggunakan biometrik atau security key."
                >
                    <div className="flex gap-2">
                        <input
                            className={input}
                            onChange={(e) => setPasskeyName(e.target.value)}
                            value={passkeyName}
                        />
                        <button
                            className="shrink-0 rounded-xl bg-blue-600 px-4 font-bold text-white disabled:opacity-60"
                            disabled={!passkeyName || passkey.isLoading}
                            onClick={() => passkey.register(passkeyName)}
                        >
                            <Icon name="fingerprint" size={18} />
                        </button>
                    </div>
                    {passkey.error && (
                        <p className="mt-2 text-sm text-red-600">
                            {passkey.error}
                        </p>
                    )}
                    <div className="mt-4 divide-y divide-slate-100">
                        {security.passkeys.map((item) => (
                            <div
                                className="flex items-center justify-between gap-4 py-3"
                                key={item.id}
                            >
                                <div>
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-xs text-slate-500">
                                        Terakhir dipakai{' '}
                                        {item.lastUsedAt
                                            ? new Date(
                                                  item.lastUsedAt,
                                              ).toLocaleString('id-ID')
                                            : 'belum pernah'}
                                    </p>
                                </div>
                                <Link
                                    as="button"
                                    className="min-h-10 rounded-lg px-3 text-sm font-bold text-red-600"
                                    href={destroyPasskey(item.id)}
                                    method="delete"
                                >
                                    Hapus
                                </Link>
                            </div>
                        ))}
                        {security.passkeys.length === 0 && (
                            <p className="py-4 text-sm text-slate-500">
                                Belum ada passkey terdaftar.
                            </p>
                        )}
                    </div>
                </Card>
                <div className="xl:col-span-2">
                    <Card
                        title="Sesi aktif"
                        description="Tinjau perangkat yang masih memiliki sesi login."
                    >
                        <div className="divide-y divide-slate-100">
                            {security.sessions.map((session) => (
                                <div
                                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                                    key={session.id}
                                >
                                    <div>
                                        <p className="font-semibold">
                                            {session.current
                                                ? 'Perangkat ini'
                                                : 'Sesi perangkat'}{' '}
                                            ·{' '}
                                            {session.ipAddress ??
                                                'IP tidak tersedia'}
                                        </p>
                                        <p className="mt-1 max-w-3xl truncate text-xs text-slate-500">
                                            {session.userAgent ??
                                                'User agent tidak tersedia'}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Aktif{' '}
                                            {new Date(
                                                session.lastActiveAt,
                                            ).toLocaleString('id-ID')}
                                        </p>
                                    </div>
                                    <Link
                                        as="button"
                                        className="min-h-10 rounded-lg border border-red-200 px-3 text-sm font-bold text-red-600"
                                        href={destroySession(session.id)}
                                        method="delete"
                                    >
                                        Akhiri sesi
                                    </Link>
                                </div>
                            ))}
                            {security.sessions.length === 0 && (
                                <p className="py-4 text-sm text-slate-500">
                                    Tidak ada sesi database yang aktif.
                                </p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
function Card({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">{title}</h2>
            <p className="mt-1 mb-5 text-sm leading-6 text-slate-500">
                {description}
            </p>
            {children}
        </section>
    );
}
