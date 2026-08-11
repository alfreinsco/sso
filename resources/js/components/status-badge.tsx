import { Icon } from '@/components/icon';

const styles = {
    active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300',
    inactive:
        'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/50 dark:text-slate-300',
    maintenance:
        'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300',
};

const labels = {
    active: 'Aktif',
    inactive: 'Nonaktif',
    maintenance: 'Pemeliharaan',
};

export function StatusBadge({ status }: { status: keyof typeof styles }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
        >
            <Icon name={status === 'active' ? 'check' : 'alert'} size={13} />
            {labels[status]}
        </span>
    );
}
