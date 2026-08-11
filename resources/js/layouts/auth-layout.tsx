import { Head, Link, usePage } from '@inertiajs/react';

import { BrandLogo } from '@/components/brand-logo';
import { Icon } from '@/components/icon';
import { home } from '@/routes';

type AuthLayoutProps = {
    title: string;
    eyebrow?: string;
    description: string;
    children: React.ReactNode;
};

export default function AuthLayout({
    title,
    eyebrow,
    description,
    children,
}: AuthLayoutProps) {
    const { name } = usePage<{ name: string }>().props;

    return (
        <>
            <Head title={title} />
            <main className="grid min-h-dvh bg-slate-50 lg:grid-cols-[1fr_1.05fr]">
                <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col xl:p-16">
                    <div className="absolute inset-0" aria-hidden="true">
                        <div className="absolute -top-40 -left-36 size-[32rem] rounded-full bg-blue-600/25 blur-3xl" />
                        <div className="absolute right-0 bottom-0 size-[28rem] translate-x-1/3 translate-y-1/3 rounded-full bg-cyan-400/15 blur-3xl" />
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.04)_1px,transparent_1px)] bg-[size:40px_40px]" />
                    </div>
                    <Link
                        className="relative z-10 w-fit [&_span]:text-white"
                        href={home.url()}
                    >
                        <BrandLogo />
                    </Link>
                    <div className="relative z-10 my-auto max-w-xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-200">
                            <Icon name="shield" size={15} /> Enterprise Identity
                            Platform
                        </span>
                        <h1 className="mt-7 text-4xl leading-tight font-bold tracking-[-0.04em] text-balance xl:text-5xl">
                            Identitas tepercaya untuk setiap aplikasi.
                        </h1>
                        <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
                            OAuth 2.0, OpenID Connect, MFA, passkeys, dan audit
                            keamanan dalam satu gerbang terpusat.
                        </p>
                    </div>
                    <p className="relative z-10 text-xs text-slate-500">
                        Dilindungi dengan standar keamanan enterprise.
                    </p>
                </section>
                <section className="flex min-h-dvh items-center justify-center px-5 py-10 sm:px-8">
                    <div className="w-full max-w-md">
                        <div className="mb-8 lg:hidden">
                            <BrandLogo />
                        </div>
                        <p className="text-xs font-bold tracking-[0.16em] text-blue-600 uppercase">
                            {eyebrow ?? `${name} Identity`}
                        </p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
                            {title}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            {description}
                        </p>
                        <div className="mt-8">{children}</div>
                    </div>
                </section>
            </main>
        </>
    );
}
