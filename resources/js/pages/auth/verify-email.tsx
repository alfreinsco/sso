import { Link, usePage } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail() {
    const status = (usePage().props.flash as { status?: string } | undefined)
        ?.status;

    return (
        <AuthLayout
            title="Verifikasi email"
            description="Buka tautan yang kami kirim ke email organisasi Anda sebelum melanjutkan."
        >
            {status === 'verification-link-sent' && (
                <p className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                    Tautan verifikasi baru telah dikirim.
                </p>
            )}
            <div className="flex flex-col gap-3">
                <Link
                    as="button"
                    className="h-12 rounded-xl bg-blue-600 px-4 font-bold text-white"
                    href={send()}
                    method="post"
                >
                    Kirim ulang email verifikasi
                </Link>
                <Link
                    as="button"
                    className="h-12 rounded-xl border border-slate-300 px-4 font-semibold text-slate-700"
                    href={logout()}
                    method="post"
                >
                    Keluar
                </Link>
            </div>
        </AuthLayout>
    );
}
