import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { BrandLogo } from '@/components/brand-logo';
import { Icon } from '@/components/icon';
import type { IconName } from '@/components/icon';
import { dashboard, logout } from '@/routes';
import { index as applicationsIndex } from '@/routes/applications';
import { index as auditIndex } from '@/routes/audit';
import { index as securityIndex } from '@/routes/security';
import { index as usersIndex } from '@/routes/users';
import type { Auth } from '@/types';

type SharedProps = {
    name: string;
    auth: Auth;
    flash: { success?: string; error?: string; clientSecret?: string };
};

type AppLayoutProps = {
    title: string;
    description?: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
};

const navigation = (
    auth: Auth,
): Array<{
    label: string;
    icon: IconName;
    href?: string;
    active: (url: string) => boolean;
}> => [
    {
        label: 'Ringkasan',
        icon: 'dashboard',
        href: dashboard.url(),
        active: (url) => url.startsWith('/dashboard'),
    },
    {
        label: 'Aplikasi',
        icon: 'apps',
        href: applicationsIndex.url(),
        active: (url) => url.startsWith('/applications'),
    },
    ...(auth.permissions.manageUsers
        ? [
              {
                  label: 'Pengguna',
                  icon: 'users' as IconName,
                  href: usersIndex.url(),
                  active: (url: string) => url.startsWith('/users'),
              },
          ]
        : []),
    ...(auth.permissions.viewAudit
        ? [
              {
                  label: 'Audit Log',
                  icon: 'activity' as IconName,
                  href: auditIndex.url(),
                  active: (url: string) => url.startsWith('/audit'),
              },
          ]
        : []),
];

function Sidebar({
    url,
    onNavigate,
    auth,
}: {
    url: string;
    onNavigate?: () => void;
    auth: Auth;
}) {
    return (
        <div className="flex h-full flex-col bg-slate-950 text-slate-300">
            <div className="flex h-20 items-center border-b border-white/10 px-6">
                <div className="[&_span]:text-white">
                    <BrandLogo />
                </div>
            </div>
            <nav aria-label="Navigasi utama" className="flex-1 px-3 py-6">
                <p className="px-3 text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                    Workspace
                </p>
                <div className="mt-3 flex flex-col gap-1">
                    {navigation(auth).map((item) => {
                        const isActive = item.active(url);
                        const className = `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                            isActive
                                ? 'bg-blue-600 text-white'
                                : item.href
                                  ? 'text-slate-400 hover:bg-white/6 hover:text-white'
                                  : 'cursor-not-allowed text-slate-600'
                        }`;

                        if (!item.href) {
                            return (
                                <div
                                    aria-disabled="true"
                                    className={className}
                                    key={item.label}
                                    title="Segera tersedia"
                                >
                                    <Icon name={item.icon} size={19} />
                                    <span>{item.label}</span>
                                    <span className="ml-auto rounded-md bg-white/5 px-1.5 py-0.5 text-[9px] font-bold tracking-wide uppercase">
                                        Segera
                                    </span>
                                </div>
                            );
                        }

                        return (
                            <Link
                                href={item.href}
                                className={className}
                                key={item.label}
                                onClick={onNavigate}
                                prefetch
                            >
                                <Icon name={item.icon} size={19} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
            <div className="border-t border-white/10 p-3">
                <div className="mb-3 rounded-xl border border-white/8 bg-white/4 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                        <span className="size-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
                        Semua sistem normal
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-slate-500">
                        Identity gateway beroperasi stabil.
                    </p>
                </div>
                <Link
                    href={securityIndex.url()}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-slate-400 transition-colors hover:bg-white/6 hover:text-white"
                >
                    <Icon name="settings" size={19} />
                    Keamanan akun
                </Link>
            </div>
        </div>
    );
}

export default function AppLayout({
    title,
    description,
    children,
    actions,
}: AppLayoutProps) {
    const { name, auth, flash } = usePage<SharedProps>().props;
    const url = usePage().url;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-dvh bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
            <a
                href="#main-content"
                className="sr-only z-50 rounded-lg bg-white px-4 py-3 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
                Lewati ke konten utama
            </a>
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
                <Sidebar url={url} auth={auth} />
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        aria-label="Tutup navigasi"
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                        onClick={() => setMobileMenuOpen(false)}
                        type="button"
                    />
                    <aside className="relative h-full w-[min(82vw,20rem)]">
                        <Sidebar
                            url={url}
                            auth={auth}
                            onNavigate={() => setMobileMenuOpen(false)}
                        />
                    </aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
                    <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                aria-label="Buka navigasi"
                                className="flex size-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden dark:border-slate-800 dark:text-slate-300"
                                onClick={() => setMobileMenuOpen(true)}
                                type="button"
                            >
                                <Icon name="menu" />
                            </button>
                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                                    {name} Command Center
                                </p>
                                <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Papua Enterprise Workspace
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {auth.user.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {auth.user.email}
                                </p>
                            </div>
                            <span className="flex size-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 ring-1 ring-blue-600/10 dark:bg-blue-400/10 dark:text-blue-300">
                                {auth.user.name.slice(0, 2).toUpperCase()}
                            </span>
                            <Link
                                aria-label="Keluar"
                                as="button"
                                className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-red-400/10 dark:hover:text-red-300"
                                href={logout()}
                                method="post"
                            >
                                <Icon name="logout" size={19} />
                            </Link>
                        </div>
                    </div>
                </header>

                <main
                    className="px-4 py-7 sm:px-6 lg:px-8 lg:py-9"
                    id="main-content"
                    tabIndex={-1}
                >
                    <div className="mx-auto max-w-[1600px]">
                        {flash.success && (
                            <div
                                aria-live="polite"
                                className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-400/10 dark:text-emerald-300"
                            >
                                <Icon name="check" size={18} />
                                {flash.success}
                            </div>
                        )}
                        {flash.error && (
                            <div
                                aria-live="assertive"
                                className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                            >
                                <Icon name="alert" size={18} />
                                {flash.error}
                            </div>
                        )}
                        {flash.clientSecret && (
                            <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                                <p className="font-bold">
                                    Simpan client secret sekarang
                                </p>
                                <p className="mt-1 text-xs leading-5 text-amber-800">
                                    Secret hanya ditampilkan satu kali dan tidak
                                    dapat dipulihkan.
                                </p>
                                <code className="mt-3 block overflow-x-auto rounded-lg bg-slate-950 px-3 py-2 font-mono text-xs text-white">
                                    {flash.clientSecret}
                                </code>
                            </div>
                        )}
                        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                                    {title}
                                </h1>
                                {description && (
                                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 sm:text-base dark:text-slate-400">
                                        {description}
                                    </p>
                                )}
                            </div>
                            {actions && (
                                <div className="shrink-0">{actions}</div>
                            )}
                        </div>
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
