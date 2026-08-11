import { usePage } from '@inertiajs/react';

import { Icon } from '@/components/icon';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
    const { name } = usePage<{ name: string }>().props;

    return (
        <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white ring-4 ring-blue-500/10">
                <Icon name="fingerprint" size={22} />
            </span>
            {!compact && (
                <span className="leading-none">
                    <span className="block text-[15px] font-bold tracking-tight text-slate-950 dark:text-white">
                        {name.toUpperCase()}
                    </span>
                    <span className="mt-1 block text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase dark:text-slate-400">
                        Single Sign-On Gateway
                    </span>
                </span>
            )}
        </div>
    );
}
