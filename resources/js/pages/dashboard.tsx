import { Head, Link } from '@inertiajs/react';

import { index as applicationsIndex } from '@/actions/App/Http/Controllers/SsoApplicationController';
import { Icon } from '@/components/icon';
import type { IconName } from '@/components/icon';
import { StatusBadge } from '@/components/status-badge';
import AppLayout from '@/layouts/app-layout';

type ApplicationSummary = {
    id: number;
    name: string;
    platform: 'web' | 'mobile';
    protocol: 'oidc' | 'oauth2' | 'saml';
    status: 'active' | 'maintenance' | 'inactive';
    successful_logins_24h: number;
    failed_logins_24h: number;
    uptime_percent: number | string;
    last_used_at: string | null;
};

type DashboardProps = {
    metrics: {
        applications: number;
        activeApplications: number;
        users: number;
        successfulLogins: number;
        failedLogins: number;
        successRate: number;
    };
    applicationTraffic: ApplicationSummary[];
    recentApplications: ApplicationSummary[];
};

const numberFormatter = new Intl.NumberFormat('id-ID');

function MetricCard({
    label,
    value,
    detail,
    icon,
    tone,
}: {
    label: string;
    value: string;
    detail: string;
    icon: IconName;
    tone: 'blue' | 'emerald' | 'violet' | 'amber';
}) {
    const tones = {
        blue: 'bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300',
        emerald:
            'bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300',
        violet: 'bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300',
        amber: 'bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300',
    };

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {label}
                    </p>
                    <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                        {value}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {detail}
                    </p>
                </div>
                <span
                    className={`flex size-11 items-center justify-center rounded-xl ${tones[tone]}`}
                >
                    <Icon name={icon} size={21} />
                </span>
            </div>
        </article>
    );
}

function formatRelativeDate(value: string | null) {
    if (!value) {
        return 'Belum pernah digunakan';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

export default function Dashboard({
    metrics,
    applicationTraffic,
    recentApplications,
}: DashboardProps) {
    const maxTraffic = Math.max(
        ...applicationTraffic.map(
            (application) => application.successful_logins_24h,
        ),
        1,
    );

    return (
        <AppLayout
            title="Ringkasan identitas"
            description="Pantau kesehatan gateway, volume autentikasi, dan aplikasi yang terhubung dalam satu tempat."
            actions={
                <Link
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    href={applicationsIndex()}
                >
                    Kelola aplikasi
                    <Icon name="arrow-up-right" size={17} />
                </Link>
            }
        >
            <Head title="Dashboard" />

            <section
                aria-label="Metrik utama"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                <MetricCard
                    label="Aplikasi terdaftar"
                    value={numberFormatter.format(metrics.applications)}
                    detail={`${metrics.activeApplications} aplikasi aktif`}
                    icon="apps"
                    tone="blue"
                />
                <MetricCard
                    label="Login berhasil (24 jam)"
                    value={numberFormatter.format(metrics.successfulLogins)}
                    detail={`${metrics.successRate}% tingkat keberhasilan`}
                    icon="fingerprint"
                    tone="emerald"
                />
                <MetricCard
                    label="Pengguna direktori"
                    value={numberFormatter.format(metrics.users)}
                    detail="Identitas lokal terkelola"
                    icon="users"
                    tone="violet"
                />
                <MetricCard
                    label="Login gagal (24 jam)"
                    value={numberFormatter.format(metrics.failedLogins)}
                    detail="Perlu ditinjau pada audit log"
                    icon="alert"
                    tone="amber"
                />
            </section>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(22rem,0.8fr)]">
                <section
                    className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                    aria-labelledby="traffic-title"
                >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                        <div>
                            <h2
                                className="text-base font-bold text-slate-950 dark:text-white"
                                id="traffic-title"
                            >
                                Traffic autentikasi per aplikasi
                            </h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Login berhasil dalam 24 jam terakhir.
                            </p>
                        </div>
                        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                            <span className="size-2 rounded-full bg-emerald-500" />
                            Live snapshot
                        </span>
                    </div>

                    {applicationTraffic.length > 0 ? (
                        <div className="mt-7 flex flex-col gap-5">
                            {applicationTraffic.map((application) => (
                                <div
                                    className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_5rem] sm:items-center"
                                    key={application.id}
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            {application.name}
                                        </p>
                                        <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                            {application.protocol}
                                        </p>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
                                            style={{
                                                width: `${Math.max((application.successful_logins_24h / maxTraffic) * 100, 4)}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="text-right text-sm font-bold text-slate-700 tabular-nums dark:text-slate-200">
                                        {numberFormatter.format(
                                            application.successful_logins_24h,
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-8 rounded-xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-700">
                            <Icon
                                className="mx-auto text-slate-300"
                                name="activity"
                                size={30}
                            />
                            <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                Belum ada traffic autentikasi
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                                Daftarkan aplikasi untuk mulai menerima data.
                            </p>
                        </div>
                    )}
                </section>

                <section
                    className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    aria-labelledby="recent-title"
                >
                    <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 dark:border-slate-800">
                        <div>
                            <h2
                                className="text-base font-bold text-slate-950 dark:text-white"
                                id="recent-title"
                            >
                                Aktivitas aplikasi
                            </h2>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Terakhir menggunakan gateway.
                            </p>
                        </div>
                        <Icon className="text-slate-400" name="activity" />
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentApplications.map((application) => (
                            <div
                                className="flex items-center gap-3 px-5 py-4"
                                key={application.id}
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    <Icon
                                        name={
                                            application.platform === 'web'
                                                ? 'globe'
                                                : 'smartphone'
                                        }
                                        size={18}
                                    />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        {application.name}
                                    </p>
                                    <p className="mt-1 truncate text-xs text-slate-400">
                                        {formatRelativeDate(
                                            application.last_used_at,
                                        )}
                                    </p>
                                </div>
                                <StatusBadge status={application.status} />
                            </div>
                        ))}
                    </div>
                    <Link
                        className="flex min-h-12 items-center justify-center gap-2 border-t border-slate-100 text-sm font-semibold text-blue-600 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                        href={applicationsIndex()}
                    >
                        Lihat semua aplikasi
                        <Icon name="chevron-right" size={16} />
                    </Link>
                </section>
            </div>

            <section
                className="mt-6 grid gap-4 md:grid-cols-3"
                aria-label="Kesiapan keamanan"
            >
                {[
                    [
                        'Koneksi terenkripsi',
                        'Seluruh session memakai perlindungan CSRF dan cookie aman.',
                        'lock',
                    ],
                    [
                        'Protokol enterprise',
                        'Registry siap untuk integrasi OIDC, OAuth 2.0, dan SAML.',
                        'key',
                    ],
                    [
                        'Pemantauan terpusat',
                        'Status aplikasi dan kegagalan login terlihat dalam satu panel.',
                        'activity',
                    ],
                ].map(([title, description, icon]) => (
                    <article
                        className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                        key={title}
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300">
                            <Icon name={icon as IconName} size={19} />
                        </span>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                {title}
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                {description}
                            </p>
                        </div>
                    </article>
                ))}
            </section>
        </AppLayout>
    );
}
