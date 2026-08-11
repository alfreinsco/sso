import { Form, Head, Link, usePage } from '@inertiajs/react';
import { usePasskeyVerify } from '@laravel/passkeys/react';
import { useState } from 'react';

import { BrandLogo } from '@/components/brand-logo';
import { Icon } from '@/components/icon';
import { store } from '@/routes/login';
import { request as forgotPassword } from '@/routes/password';

type LoginProps = {
    demoCredentials: {
        email: string;
        password: string;
    } | null;
};

export default function Login({ demoCredentials }: LoginProps) {
    const { name } = usePage<{ name: string }>().props;
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState(demoCredentials?.email ?? '');
    const [password, setPassword] = useState(demoCredentials?.password ?? '');
    const passkey = usePasskeyVerify({
        autofill: true,
        onSuccess: (response) => {
            if (response.redirect) {
                window.location.href = response.redirect;
            }
        },
    });

    return (
        <>
            <Head title="Masuk" />
            <main className="grid min-h-dvh bg-white lg:grid-cols-[1.08fr_0.92fr] dark:bg-slate-950">
                <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col xl:p-16">
                    <div
                        className="absolute inset-0 opacity-50"
                        aria-hidden="true"
                    >
                        <div className="absolute -top-32 -left-24 size-[34rem] rounded-full bg-blue-600/25 blur-3xl" />
                        <div className="absolute right-0 bottom-0 size-[30rem] translate-x-1/3 translate-y-1/3 rounded-full bg-cyan-500/15 blur-3xl" />
                        <svg
                            className="absolute inset-0 h-full w-full opacity-[0.08]"
                            viewBox="0 0 800 800"
                        >
                            <defs>
                                <pattern
                                    id="grid"
                                    width="40"
                                    height="40"
                                    patternUnits="userSpaceOnUse"
                                >
                                    <path
                                        d="M40 0H0V40"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1"
                                    />
                                </pattern>
                            </defs>
                            <rect
                                width="100%"
                                height="100%"
                                fill="url(#grid)"
                            />
                        </svg>
                    </div>

                    <div className="relative z-10 [&_span]:text-white">
                        <BrandLogo />
                    </div>

                    <div className="relative z-10 my-auto max-w-2xl py-16">
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-200">
                            <Icon name="shield" size={15} />
                            Satu identitas untuk seluruh ekosistem digital
                        </span>
                        <h1 className="mt-7 max-w-xl text-4xl leading-[1.12] font-bold tracking-[-0.035em] text-balance xl:text-5xl">
                            Akses aman. Kendali terpusat. Pengalaman tanpa
                            hambatan.
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 xl:text-lg xl:leading-8">
                            {name} menyatukan autentikasi aplikasi web dan
                            mobile dalam satu gerbang identitas yang mudah
                            diawasi.
                        </p>

                        <div className="mt-10 grid max-w-xl gap-4 sm:grid-cols-3">
                            {[
                                ['99,99%', 'Target ketersediaan'],
                                ['OIDC', 'Standar modern'],
                                ['24/7', 'Audit & observasi'],
                            ].map(([value, label]) => (
                                <div
                                    className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
                                    key={label}
                                >
                                    <p className="text-xl font-bold text-white">
                                        {value}
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-slate-400">
                                        {label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500">
                        <span>Enterprise Identity Platform</span>
                        <span className="inline-flex items-center gap-2 text-emerald-300">
                            <span className="size-2 rounded-full bg-emerald-400" />
                            Sistem normal
                        </span>
                    </div>
                </section>

                <section className="flex min-h-dvh items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
                    <div className="w-full max-w-md">
                        <div className="mb-10 lg:hidden">
                            <BrandLogo />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                                Selamat datang kembali
                            </p>
                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                Masuk ke {name}
                            </h2>
                            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                Gunakan akun organisasi Anda untuk mengelola
                                seluruh akses aplikasi.
                            </p>
                        </div>

                        <Form
                            {...store.form()}
                            className="mt-8"
                            disableWhileProcessing
                        >
                            {({ errors, processing }) => (
                                <div className="flex flex-col gap-5">
                                    <div>
                                        <label
                                            className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                            htmlFor="email"
                                        >
                                            Email organisasi
                                        </label>
                                        <div className="relative">
                                            <Icon
                                                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                                                name="users"
                                                size={18}
                                            />
                                            <input
                                                autoComplete="email webauthn"
                                                autoFocus
                                                className="h-12 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-11 text-base text-slate-950 transition outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                id="email"
                                                name="email"
                                                onChange={(event) =>
                                                    setEmail(event.target.value)
                                                }
                                                placeholder="nama@organisasi.go.id"
                                                required
                                                type="email"
                                                value={email}
                                            />
                                        </div>
                                        {errors.email && (
                                            <p
                                                className="mt-2 text-sm text-red-600"
                                                role="alert"
                                            >
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <div className="mb-2 flex items-center justify-between gap-3">
                                            <label
                                                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                                                htmlFor="password"
                                            >
                                                Kata sandi
                                            </label>
                                            <span className="text-xs font-medium text-slate-400">
                                                Minimal 8 karakter
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <Icon
                                                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                                                name="lock"
                                                size={18}
                                            />
                                            <input
                                                autoComplete="current-password"
                                                className="h-12 w-full rounded-xl border border-slate-300 bg-white pr-12 pl-11 text-base text-slate-950 transition outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                id="password"
                                                name="password"
                                                onChange={(event) =>
                                                    setPassword(
                                                        event.target.value,
                                                    )
                                                }
                                                required
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                value={password}
                                            />
                                            <button
                                                aria-label={
                                                    showPassword
                                                        ? 'Sembunyikan kata sandi'
                                                        : 'Tampilkan kata sandi'
                                                }
                                                className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800 dark:hover:text-white"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (visible) => !visible,
                                                    )
                                                }
                                                type="button"
                                            >
                                                <Icon
                                                    name={
                                                        showPassword
                                                            ? 'eye-off'
                                                            : 'eye'
                                                    }
                                                    size={18}
                                                />
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p
                                                className="mt-2 text-sm text-red-600"
                                                role="alert"
                                            >
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                                        <input
                                            className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                            name="remember"
                                            type="checkbox"
                                            value="1"
                                        />
                                        Ingat perangkat ini selama 30 hari
                                    </label>

                                    <Link
                                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                                        href={forgotPassword.url()}
                                    >
                                        Lupa kata sandi?
                                    </Link>

                                    <button
                                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                                        disabled={processing}
                                        type="submit"
                                    >
                                        {processing ? (
                                            <>
                                                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                Memverifikasi...
                                            </>
                                        ) : (
                                            <>
                                                Masuk dengan aman
                                                <Icon
                                                    name="arrow-up-right"
                                                    size={17}
                                                />
                                            </>
                                        )}
                                    </button>
                                    <button
                                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                        disabled={
                                            !passkey.isSupported ||
                                            passkey.isLoading
                                        }
                                        onClick={() => passkey.verify()}
                                        type="button"
                                    >
                                        <Icon name="fingerprint" size={18} />
                                        {passkey.isLoading
                                            ? 'Memverifikasi passkey...'
                                            : 'Masuk dengan passkey'}
                                    </button>
                                    {passkey.error && (
                                        <p
                                            className="text-sm text-red-600"
                                            role="alert"
                                        >
                                            {passkey.error}
                                        </p>
                                    )}
                                </div>
                            )}
                        </Form>

                        {demoCredentials && (
                            <button
                                className="mt-6 w-full rounded-xl border border-dashed border-blue-300 bg-blue-50 px-4 py-3 text-left text-xs leading-5 text-blue-800 transition hover:border-blue-400 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-blue-500/30 dark:bg-blue-400/10 dark:text-blue-200"
                                onClick={() => {
                                    setEmail(demoCredentials.email);
                                    setPassword(demoCredentials.password);
                                }}
                                type="button"
                            >
                                <span className="font-bold">
                                    Akun demo lokal
                                </span>
                                <span className="mt-0.5 block font-mono">
                                    {demoCredentials.email} /{' '}
                                    {demoCredentials.password}
                                </span>
                            </button>
                        )}

                        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                            <Icon name="shield" size={15} />
                            Dilindungi enkripsi session dan CSRF Laravel
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
