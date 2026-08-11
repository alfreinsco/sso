import { Form, Head, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
    exportMethod as exportApplications,
    index as applicationsIndex,
    store as storeApplication,
} from '@/actions/App/Http/Controllers/SsoApplicationController';
import { Icon } from '@/components/icon';
import { StatusBadge } from '@/components/status-badge';
import AppLayout from '@/layouts/app-layout';

type Application = {
    id: number;
    name: string;
    slug: string;
    client_id: string;
    platform: 'web' | 'mobile';
    protocol: 'oidc' | 'oauth2';
    environment: 'production' | 'staging' | 'development';
    status: 'active' | 'maintenance' | 'inactive';
    redirect_uris: string[];
    owner_name: string;
    owner_email: string;
    successful_logins_24h: number;
    failed_logins_24h: number;
    uptime_percent: number;
    last_used_at: string | null;
    created_at: string;
};

type PaginatedApplications = {
    data: Application[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    next_page_url: string | null;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
};

type Filters = {
    search: string;
    status: string;
    platform: string;
    protocol: string;
    environment: string;
    sort: string;
    direction: 'asc' | 'desc';
    per_page: number;
    visible_columns: string;
};

type SelectionState =
    | { mode: 'explicit'; selectedIds: number[] }
    | { mode: 'all'; excludedIds: number[] };

type ApplicationsIndexProps = {
    applications: PaginatedApplications;
    filters: Filters;
};

const columns = [
    { id: 'name', label: 'Aplikasi', sortable: true, hideable: false },
    { id: 'client_id', label: 'Client ID', sortable: false, hideable: true },
    { id: 'protocol', label: 'Protokol', sortable: true, hideable: true },
    {
        id: 'environment',
        label: 'Environment',
        sortable: false,
        hideable: true,
    },
    { id: 'traffic', label: 'Traffic 24 jam', sortable: true, hideable: true },
    { id: 'owner', label: 'Pemilik', sortable: false, hideable: true },
    {
        id: 'last_used_at',
        label: 'Terakhir aktif',
        sortable: true,
        hideable: true,
    },
    { id: 'action', label: 'Aksi', sortable: false, hideable: false },
] as const;

const defaultVisibleColumns = columns.map((column) => column.id);
const inputClassName =
    'h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white';

function formatDate(value: string | null) {
    if (!value) {
        return 'Belum aktif';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function PageNumberInput({
    currentPage,
    lastPage,
    onGoToPage,
}: {
    currentPage: number;
    lastPage: number;
    onGoToPage: (page: number) => void;
}) {
    const [value, setValue] = useState(String(currentPage));

    return (
        <div className="flex h-10 items-center rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
            <input
                className="w-10 bg-transparent text-center text-sm font-bold text-slate-800 tabular-nums outline-none dark:text-white"
                id="page-number"
                max={lastPage}
                min={1}
                onBlur={() => onGoToPage(Number(value))}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        onGoToPage(Number(value));
                    }
                }}
                type="number"
                value={value}
            />
            <span>/ {lastPage}</span>
        </div>
    );
}

function RegistrationDialog({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    useEffect(() => {
        if (!open) {
            return;
        }

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', closeOnEscape);

        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [onClose, open]);

    if (!open) {
        return null;
    }

    return (
        <div
            aria-labelledby="registration-title"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
            role="dialog"
        >
            <button
                aria-label="Tutup dialog"
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                onClick={onClose}
                type="button"
            />
            <div className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white sm:max-w-2xl sm:rounded-2xl dark:bg-slate-900">
                <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h2
                            className="text-lg font-bold text-slate-950 dark:text-white"
                            id="registration-title"
                        >
                            Daftarkan aplikasi
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Buat client baru untuk integrasi web atau mobile.
                        </p>
                    </div>
                    <button
                        aria-label="Tutup"
                        className="flex size-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800 dark:hover:text-white"
                        onClick={onClose}
                        type="button"
                    >
                        <Icon name="x" />
                    </button>
                </div>

                <Form
                    {...storeApplication.form()}
                    onSuccess={onClose}
                    resetOnSuccess
                >
                    {({ errors, processing }) => (
                        <div>
                            <div className="grid gap-5 px-5 py-6 sm:grid-cols-2 sm:px-6">
                                <div className="sm:col-span-2">
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="name"
                                    >
                                        Nama aplikasi
                                    </label>
                                    <input
                                        autoFocus
                                        className={inputClassName}
                                        id="name"
                                        name="name"
                                        placeholder="Contoh: Portal Kepegawaian"
                                        required
                                    />
                                    {errors.name && (
                                        <p
                                            className="mt-2 text-xs text-red-600"
                                            role="alert"
                                        >
                                            {errors.name}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="platform"
                                    >
                                        Platform
                                    </label>
                                    <select
                                        className={inputClassName}
                                        defaultValue="web"
                                        id="platform"
                                        name="platform"
                                    >
                                        <option value="web">Web</option>
                                        <option value="mobile">Mobile</option>
                                    </select>
                                </div>
                                <div>
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="protocol"
                                    >
                                        Protokol
                                    </label>
                                    <select
                                        className={inputClassName}
                                        defaultValue="oidc"
                                        id="protocol"
                                        name="protocol"
                                    >
                                        <option value="oidc">
                                            OpenID Connect
                                        </option>
                                        <option value="oauth2">
                                            OAuth 2.0
                                        </option>
                                    </select>
                                </div>
                                <div>
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="environment"
                                    >
                                        Environment
                                    </label>
                                    <select
                                        className={inputClassName}
                                        defaultValue="production"
                                        id="environment"
                                        name="environment"
                                    >
                                        <option value="production">
                                            Production
                                        </option>
                                        <option value="staging">Staging</option>
                                        <option value="development">
                                            Development
                                        </option>
                                    </select>
                                </div>
                                <div>
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="owner_name"
                                    >
                                        Nama pemilik
                                    </label>
                                    <input
                                        className={inputClassName}
                                        id="owner_name"
                                        name="owner_name"
                                        placeholder="Tim atau PIC"
                                        required
                                    />
                                    {errors.owner_name && (
                                        <p
                                            className="mt-2 text-xs text-red-600"
                                            role="alert"
                                        >
                                            {errors.owner_name}
                                        </p>
                                    )}
                                </div>
                                <div className="sm:col-span-2">
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="owner_email"
                                    >
                                        Email pemilik
                                    </label>
                                    <input
                                        autoComplete="email"
                                        className={inputClassName}
                                        id="owner_email"
                                        name="owner_email"
                                        placeholder="tim@organisasi.go.id"
                                        required
                                        type="email"
                                    />
                                    {errors.owner_email && (
                                        <p
                                            className="mt-2 text-xs text-red-600"
                                            role="alert"
                                        >
                                            {errors.owner_email}
                                        </p>
                                    )}
                                </div>
                                <div className="sm:col-span-2">
                                    <label
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                        htmlFor="redirect_uri"
                                    >
                                        Redirect URI
                                    </label>
                                    <input
                                        className={`${inputClassName} font-mono text-xs`}
                                        id="redirect_uri"
                                        name="redirect_uri"
                                        placeholder="https://app.example.com/auth/callback"
                                        required
                                        type="url"
                                    />
                                    <p className="mt-2 text-xs leading-5 text-slate-400">
                                        Harus menggunakan URL HTTP/HTTPS yang
                                        valid. Client ID dibuat otomatis.
                                    </p>
                                    {errors.redirect_uri && (
                                        <p
                                            className="mt-2 text-xs text-red-600"
                                            role="alert"
                                        >
                                            {errors.redirect_uri}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6 dark:border-slate-800 dark:bg-slate-900">
                                <button
                                    className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    onClick={onClose}
                                    type="button"
                                >
                                    Batal
                                </button>
                                <button
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                                    disabled={processing}
                                    type="submit"
                                >
                                    {processing ? (
                                        <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    ) : (
                                        <Icon name="plus" size={17} />
                                    )}
                                    {processing
                                        ? 'Mendaftarkan...'
                                        : 'Daftarkan aplikasi'}
                                </button>
                            </div>
                        </div>
                    )}
                </Form>
            </div>
        </div>
    );
}

export default function ApplicationsIndex({
    applications,
    filters,
}: ApplicationsIndexProps) {
    const { name } = usePage<{ name: string }>().props;
    const [registrationOpen, setRegistrationOpen] = useState(false);
    const [search, setSearch] = useState(filters.search);
    const [selection, setSelection] = useState<SelectionState>({
        mode: 'explicit',
        selectedIds: [],
    });
    const [visibleColumns, setVisibleColumns] = useState<string[]>(
        filters.visible_columns
            ? filters.visible_columns.split(',')
            : defaultVisibleColumns,
    );
    const [loading, setLoading] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const selectAllRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const stopStart = router.on('start', () => setLoading(true));
        const stopFinish = router.on('finish', () => setLoading(false));

        return () => {
            stopStart();
            stopFinish();
        };
    }, []);

    const selectedCount =
        selection.mode === 'all'
            ? Math.max(applications.total - selection.excludedIds.length, 0)
            : selection.selectedIds.length;

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate =
                selectedCount > 0 && selectedCount < applications.total;
        }
    }, [applications.total, selectedCount]);

    const visibleColumnSet = useMemo(
        () => new Set(visibleColumns),
        [visibleColumns],
    );
    const hasActiveFilters = Boolean(
        filters.search ||
        filters.status ||
        filters.platform ||
        filters.protocol ||
        filters.environment,
    );

    const navigate = (
        overrides: Record<string, string | number | undefined>,
        datasetChanged = false,
    ) => {
        const nextFilters = {
            search: filters.search,
            status: filters.status,
            platform: filters.platform,
            protocol: filters.protocol,
            environment: filters.environment,
            sort: filters.sort,
            direction: filters.direction,
            per_page: filters.per_page,
            visible_columns: visibleColumns.join(','),
            ...overrides,
        };

        if (datasetChanged) {
            setSelection({ mode: 'explicit', selectedIds: [] });
        }

        router.get(applicationsIndex().url, nextFilters, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const handleSearch = (value: string) => {
        setSearch(value);

        if (searchTimer.current) {
            clearTimeout(searchTimer.current);
        }

        searchTimer.current = setTimeout(() => {
            navigate({ search: value, page: 1 }, true);
        }, 350);
    };

    const isSelected = (id: number) => {
        return selection.mode === 'all'
            ? !selection.excludedIds.includes(id)
            : selection.selectedIds.includes(id);
    };

    const toggleRow = (id: number) => {
        setSelection((current) => {
            if (current.mode === 'all') {
                return {
                    mode: 'all',
                    excludedIds: current.excludedIds.includes(id)
                        ? current.excludedIds.filter(
                              (excludedId) => excludedId !== id,
                          )
                        : [...current.excludedIds, id],
                };
            }

            return {
                mode: 'explicit',
                selectedIds: current.selectedIds.includes(id)
                    ? current.selectedIds.filter(
                          (selectedId) => selectedId !== id,
                      )
                    : [...current.selectedIds, id],
            };
        });
    };

    const toggleGlobalSelection = () => {
        setSelection(
            selectedCount > 0
                ? { mode: 'explicit', selectedIds: [] }
                : { mode: 'all', excludedIds: [] },
        );
    };

    const toggleColumn = (columnId: string) => {
        const nextColumns = visibleColumns.includes(columnId)
            ? visibleColumns.filter((id) => id !== columnId)
            : [...visibleColumns, columnId];

        setVisibleColumns(nextColumns);
        navigate({ visible_columns: nextColumns.join(',') });
    };

    const sortBy = (column: string) => {
        if (filters.sort !== column) {
            navigate({ sort: column, direction: 'asc', page: 1 });

            return;
        }

        if (filters.direction === 'asc') {
            navigate({ sort: column, direction: 'desc', page: 1 });

            return;
        }

        navigate({ sort: 'last_used_at', direction: 'desc', page: 1 });
    };

    const exportCsv = () => {
        const params = new URLSearchParams();

        for (const key of [
            'search',
            'status',
            'platform',
            'protocol',
            'environment',
        ] as const) {
            if (filters[key]) {
                params.set(key, filters[key]);
            }
        }

        if (selection.mode === 'explicit' && selection.selectedIds.length > 0) {
            params.set('selection_mode', 'explicit');
            selection.selectedIds.forEach((id) =>
                params.append('selected_ids[]', String(id)),
            );
        }

        if (selection.mode === 'all') {
            params.set('selection_mode', 'all');
            selection.excludedIds.forEach((id) =>
                params.append('excluded_ids[]', String(id)),
            );
        }

        window.location.assign(
            `${exportApplications.url()}?${params.toString()}`,
        );
    };

    const copyClientId = async (application: Application) => {
        await navigator.clipboard.writeText(application.client_id);
        setCopiedId(application.id);
        window.setTimeout(() => setCopiedId(null), 1800);
    };

    const resetFilters = () => {
        setSearch('');
        navigate(
            {
                search: '',
                status: '',
                platform: '',
                protocol: '',
                environment: '',
                page: 1,
            },
            true,
        );
    };

    const goToPage = (page: number) => {
        const validPage = Math.min(Math.max(page, 1), applications.last_page);
        navigate({ page: validPage });
    };

    return (
        <AppLayout
            title="Aplikasi terhubung"
            description="Kelola client web dan mobile, protokol autentikasi, serta kesehatan integrasi dari satu registry."
            actions={
                <button
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
                    onClick={() => setRegistrationOpen(true)}
                    type="button"
                >
                    <Icon name="plus" size={18} />
                    Daftarkan aplikasi
                </button>
            }
        >
            <Head title="Aplikasi" />
            <RegistrationDialog
                onClose={() => setRegistrationOpen(false)}
                open={registrationOpen}
            />

            <section
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                aria-labelledby="applications-table-title"
            >
                <div className="border-b border-slate-200 p-4 sm:p-5 dark:border-slate-800">
                    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                        <div className="relative min-w-0 flex-1 xl:max-w-md">
                            <label
                                className="sr-only"
                                htmlFor="application-search"
                            >
                                Cari aplikasi
                            </label>
                            <Icon
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                                name="search"
                                size={18}
                            />
                            <input
                                className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-10 pl-10 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                id="application-search"
                                onChange={(event) =>
                                    handleSearch(event.target.value)
                                }
                                placeholder="Cari nama, client ID, atau pemilik..."
                                type="search"
                                value={search}
                            />
                            {search && (
                                <button
                                    aria-label="Hapus pencarian"
                                    className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                                    onClick={() => handleSearch('')}
                                    type="button"
                                >
                                    <Icon name="x" size={16} />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <label className="sr-only" htmlFor="status-filter">
                                Filter status
                            </label>
                            <select
                                className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                id="status-filter"
                                onChange={(event) =>
                                    navigate(
                                        { status: event.target.value, page: 1 },
                                        true,
                                    )
                                }
                                value={filters.status}
                            >
                                <option value="">Semua status</option>
                                <option value="active">Aktif</option>
                                <option value="maintenance">
                                    Pemeliharaan
                                </option>
                                <option value="inactive">Nonaktif</option>
                            </select>
                            <label
                                className="sr-only"
                                htmlFor="platform-filter"
                            >
                                Filter platform
                            </label>
                            <select
                                className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                id="platform-filter"
                                onChange={(event) =>
                                    navigate(
                                        {
                                            platform: event.target.value,
                                            page: 1,
                                        },
                                        true,
                                    )
                                }
                                value={filters.platform}
                            >
                                <option value="">Semua platform</option>
                                <option value="web">Web</option>
                                <option value="mobile">Mobile</option>
                            </select>
                            <label
                                className="sr-only"
                                htmlFor="protocol-filter"
                            >
                                Filter protokol
                            </label>
                            <select
                                className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                id="protocol-filter"
                                onChange={(event) =>
                                    navigate(
                                        {
                                            protocol: event.target.value,
                                            page: 1,
                                        },
                                        true,
                                    )
                                }
                                value={filters.protocol}
                            >
                                <option value="">Semua protokol</option>
                                <option value="oidc">OIDC</option>
                                <option value="oauth2">OAuth 2.0</option>
                            </select>

                            <details className="relative">
                                <summary className="flex min-h-11 list-none items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                                    <Icon name="columns" size={17} />
                                    Kolom
                                    <Icon name="chevron-down" size={14} />
                                </summary>
                                <div className="absolute top-full right-0 z-30 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
                                    {columns
                                        .filter((column) => column.hideable)
                                        .map((column) => (
                                            <label
                                                className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                                                key={column.id}
                                            >
                                                <input
                                                    checked={visibleColumnSet.has(
                                                        column.id,
                                                    )}
                                                    className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                                    onChange={() =>
                                                        toggleColumn(column.id)
                                                    }
                                                    type="checkbox"
                                                />
                                                {column.label}
                                            </label>
                                        ))}
                                </div>
                            </details>

                            <button
                                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                onClick={exportCsv}
                                type="button"
                            >
                                <Icon name="download" size={17} />
                                CSV
                            </button>
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Filter aktif membatasi dataset dan cakupan
                                Select All.
                            </p>
                            <button
                                className="min-h-9 px-2 text-xs font-bold text-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                                onClick={resetFilters}
                                type="button"
                            >
                                Reset filter
                            </button>
                        </div>
                    )}
                </div>

                {selectedCount > 0 && (
                    <div className="flex flex-col gap-3 border-b border-blue-200 bg-blue-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-blue-500/20 dark:bg-blue-400/10">
                        <div className="flex items-center gap-3 text-sm text-blue-900 dark:text-blue-200">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                                <Icon name="check" size={16} />
                            </span>
                            <span>
                                <strong>
                                    {selectedCount.toLocaleString('id-ID')}
                                </strong>{' '}
                                aplikasi dipilih{' '}
                                {selection.mode === 'all' &&
                                    '(seluruh dataset aktif)'}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                className="min-h-10 rounded-lg border border-blue-300 bg-white px-3 text-xs font-bold text-blue-700 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-blue-500/30 dark:bg-slate-900 dark:text-blue-300"
                                onClick={exportCsv}
                                type="button"
                            >
                                Ekspor terpilih
                            </button>
                            <button
                                className="min-h-10 px-3 text-xs font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-blue-300"
                                onClick={() =>
                                    setSelection({
                                        mode: 'explicit',
                                        selectedIds: [],
                                    })
                                }
                                type="button"
                            >
                                Hapus pilihan
                            </button>
                        </div>
                    </div>
                )}

                <div className="relative overflow-x-auto">
                    {loading && (
                        <div className="absolute top-0 right-0 left-0 z-20 h-0.5 overflow-hidden bg-blue-100">
                            <div className="h-full w-1/2 animate-pulse bg-blue-600" />
                        </div>
                    )}
                    <table
                        className="w-full min-w-[980px] border-collapse text-left"
                        aria-busy={loading}
                    >
                        <caption
                            className="sr-only"
                            id="applications-table-title"
                        >
                            Daftar aplikasi yang terhubung ke {name}
                        </caption>
                        <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] tracking-[0.08em] text-slate-500 uppercase dark:bg-slate-950 dark:text-slate-400">
                            <tr>
                                <th
                                    className="w-12 border-b border-slate-200 px-4 py-3 dark:border-slate-800"
                                    scope="col"
                                >
                                    <input
                                        aria-label="Pilih semua aplikasi pada seluruh dataset aktif"
                                        checked={
                                            selection.mode === 'all' &&
                                            selection.excludedIds.length ===
                                                0 &&
                                            applications.total > 0
                                        }
                                        className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                        disabled={applications.total === 0}
                                        onChange={toggleGlobalSelection}
                                        ref={selectAllRef}
                                        type="checkbox"
                                    />
                                </th>
                                {columns.map((column) => {
                                    if (!visibleColumnSet.has(column.id)) {
                                        return null;
                                    }

                                    const sortColumn =
                                        column.id === 'traffic'
                                            ? 'successful_logins_24h'
                                            : column.id;
                                    const isSorted =
                                        filters.sort === sortColumn;

                                    return (
                                        <th
                                            aria-sort={
                                                isSorted
                                                    ? filters.direction ===
                                                      'asc'
                                                        ? 'ascending'
                                                        : 'descending'
                                                    : column.sortable
                                                      ? 'none'
                                                      : undefined
                                            }
                                            className={`border-b border-slate-200 px-4 py-3 font-bold whitespace-nowrap dark:border-slate-800 ${column.id === 'action' ? 'sticky right-0 z-10 bg-slate-50 text-right dark:bg-slate-950' : ''}`}
                                            key={column.id}
                                            scope="col"
                                        >
                                            {column.sortable ? (
                                                <button
                                                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-blue-600"
                                                    onClick={() =>
                                                        sortBy(sortColumn)
                                                    }
                                                    type="button"
                                                >
                                                    {column.label}
                                                    <Icon
                                                        className={
                                                            isSorted
                                                                ? 'text-blue-600'
                                                                : 'text-slate-300'
                                                        }
                                                        name="sort"
                                                        size={13}
                                                    />
                                                </button>
                                            ) : (
                                                column.label
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loading
                                ? Array.from({ length: 6 }).map((_, index) => (
                                      <tr key={index}>
                                          <td
                                              className="px-4 py-4"
                                              colSpan={
                                                  visibleColumns.length + 1
                                              }
                                          >
                                              <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                                          </td>
                                      </tr>
                                  ))
                                : applications.data.map((application) => {
                                      const selected = isSelected(
                                          application.id,
                                      );
                                      const rowBackground = selected
                                          ? 'bg-blue-50/80 dark:bg-blue-400/8'
                                          : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/50';

                                      return (
                                          <tr
                                              className={`group transition-colors ${rowBackground}`}
                                              key={application.id}
                                          >
                                              <td className="px-4 py-4">
                                                  <input
                                                      aria-label={`Pilih ${application.name}`}
                                                      checked={selected}
                                                      className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                                      onChange={() =>
                                                          toggleRow(
                                                              application.id,
                                                          )
                                                      }
                                                      type="checkbox"
                                                  />
                                              </td>
                                              {visibleColumnSet.has('name') && (
                                                  <td className="px-4 py-4">
                                                      <div className="flex items-center gap-3">
                                                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                              <Icon
                                                                  name={
                                                                      application.platform ===
                                                                      'web'
                                                                          ? 'globe'
                                                                          : 'smartphone'
                                                                  }
                                                                  size={18}
                                                              />
                                                          </span>
                                                          <div className="min-w-0">
                                                              <p className="max-w-56 truncate text-sm font-bold text-slate-900 dark:text-white">
                                                                  {
                                                                      application.name
                                                                  }
                                                              </p>
                                                              <p className="mt-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                                                  {
                                                                      application.platform
                                                                  }
                                                              </p>
                                                          </div>
                                                      </div>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'client_id',
                                              ) && (
                                                  <td className="px-4 py-4">
                                                      <code className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                          {application.client_id.slice(
                                                              0,
                                                              18,
                                                          )}
                                                          …
                                                      </code>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'protocol',
                                              ) && (
                                                  <td className="px-4 py-4">
                                                      <span className="text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                                                          {application.protocol}
                                                      </span>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'environment',
                                              ) && (
                                                  <td className="px-4 py-4">
                                                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                          {
                                                              application.environment
                                                          }
                                                      </span>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'traffic',
                                              ) && (
                                                  <td className="px-4 py-4">
                                                      <p className="text-sm font-bold text-slate-800 tabular-nums dark:text-slate-100">
                                                          {application.successful_logins_24h.toLocaleString(
                                                              'id-ID',
                                                          )}
                                                      </p>
                                                      <p className="mt-1 text-xs text-slate-400 tabular-nums">
                                                          {
                                                              application.failed_logins_24h
                                                          }{' '}
                                                          gagal
                                                      </p>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'owner',
                                              ) && (
                                                  <td className="px-4 py-4">
                                                      <p className="max-w-44 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                          {
                                                              application.owner_name
                                                          }
                                                      </p>
                                                      <p className="mt-1 max-w-44 truncate text-xs text-slate-400">
                                                          {
                                                              application.owner_email
                                                          }
                                                      </p>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'last_used_at',
                                              ) && (
                                                  <td className="px-4 py-4">
                                                      <p className="text-sm whitespace-nowrap text-slate-600 dark:text-slate-300">
                                                          {formatDate(
                                                              application.last_used_at,
                                                          )}
                                                      </p>
                                                      <div className="mt-2">
                                                          <StatusBadge
                                                              status={
                                                                  application.status
                                                              }
                                                          />
                                                      </div>
                                                  </td>
                                              )}
                                              {visibleColumnSet.has(
                                                  'action',
                                              ) && (
                                                  <td
                                                      className={`sticky right-0 px-4 py-4 text-right ${selected ? 'bg-blue-50 dark:bg-slate-900' : 'bg-white group-hover:bg-slate-50 dark:bg-slate-900 dark:group-hover:bg-slate-800'}`}
                                                  >
                                                      <button
                                                          aria-label={`Salin Client ID ${application.name}`}
                                                          className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:hover:bg-blue-400/10 dark:hover:text-blue-300"
                                                          onClick={() =>
                                                              copyClientId(
                                                                  application,
                                                              )
                                                          }
                                                          title="Salin Client ID"
                                                          type="button"
                                                      >
                                                          <Icon
                                                              name={
                                                                  copiedId ===
                                                                  application.id
                                                                      ? 'check'
                                                                      : 'copy'
                                                              }
                                                              size={17}
                                                          />
                                                      </button>
                                                  </td>
                                              )}
                                          </tr>
                                      );
                                  })}
                        </tbody>
                    </table>

                    {!loading && applications.data.length === 0 && (
                        <div className="border-t border-slate-100 px-6 py-16 text-center dark:border-slate-800">
                            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                <Icon
                                    name={hasActiveFilters ? 'filter' : 'apps'}
                                    size={26}
                                />
                            </span>
                            <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-100">
                                {hasActiveFilters
                                    ? 'Tidak ada hasil yang cocok'
                                    : 'Belum ada aplikasi terdaftar'}
                            </h3>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                                {hasActiveFilters
                                    ? 'Ubah kata pencarian atau reset filter untuk melihat dataset lain.'
                                    : 'Daftarkan aplikasi web atau mobile pertama untuk memulai integrasi SSO.'}
                            </p>
                            <button
                                className="mt-5 min-h-11 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                                onClick={
                                    hasActiveFilters
                                        ? resetFilters
                                        : () => setRegistrationOpen(true)
                                }
                                type="button"
                            >
                                {hasActiveFilters
                                    ? 'Reset filter'
                                    : 'Daftarkan aplikasi'}
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Menampilkan{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                            {applications.from ?? 0}–{applications.to ?? 0}
                        </strong>{' '}
                        dari{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                            {applications.total.toLocaleString('id-ID')}
                        </strong>{' '}
                        aplikasi
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <label
                            className="text-xs font-semibold text-slate-500"
                            htmlFor="per-page"
                        >
                            Baris
                        </label>
                        <input
                            className="h-10 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-sm text-slate-700 tabular-nums outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            defaultValue={applications.per_page}
                            id="per-page"
                            max={100}
                            min={5}
                            onBlur={(event) =>
                                navigate({
                                    per_page: Math.min(
                                        Math.max(
                                            Number(event.target.value) || 10,
                                            5,
                                        ),
                                        100,
                                    ),
                                    page: 1,
                                })
                            }
                            type="number"
                        />
                        <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />
                        <button
                            aria-label="Halaman pertama"
                            className="flex size-10 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            disabled={applications.current_page <= 1}
                            onClick={() => goToPage(1)}
                            type="button"
                        >
                            <Icon name="first-page" size={17} />
                        </button>
                        <button
                            aria-label="Halaman sebelumnya"
                            className="flex size-10 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            disabled={applications.current_page <= 1}
                            onClick={() =>
                                goToPage(applications.current_page - 1)
                            }
                            type="button"
                        >
                            <Icon name="chevron-left" size={17} />
                        </button>
                        <label className="sr-only" htmlFor="page-number">
                            Nomor halaman
                        </label>
                        <PageNumberInput
                            currentPage={applications.current_page}
                            key={applications.current_page}
                            lastPage={applications.last_page}
                            onGoToPage={goToPage}
                        />
                        <button
                            aria-label="Halaman berikutnya"
                            className="flex size-10 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            disabled={
                                applications.current_page >=
                                applications.last_page
                            }
                            onClick={() =>
                                goToPage(applications.current_page + 1)
                            }
                            type="button"
                        >
                            <Icon name="chevron-right" size={17} />
                        </button>
                        <button
                            aria-label="Halaman terakhir"
                            className="flex size-10 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            disabled={
                                applications.current_page >=
                                applications.last_page
                            }
                            onClick={() => goToPage(applications.last_page)}
                            type="button"
                        >
                            <Icon name="last-page" size={17} />
                        </button>
                    </div>
                </div>
            </section>

            <p className="mt-4 flex items-center gap-2 text-xs leading-5 text-slate-400">
                <Icon name="shield" size={15} />
                Export mengikuti pencarian, filter, dan seluruh pilihan lintas
                halaman. XLSX belum diaktifkan karena library spreadsheet belum
                terpasang.
            </p>
        </AppLayout>
    );
}
