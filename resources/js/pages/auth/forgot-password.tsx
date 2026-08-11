import { Form, Link, usePage } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword() {
    const status = (usePage().props.flash as { status?: string } | undefined)
        ?.status;

    return (
        <AuthLayout
            title="Pulihkan akses"
            description="Kami akan mengirim tautan aman untuk membuat kata sandi baru."
        >
            {status && (
                <p className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                    {status}
                </p>
            )}
            <Form
                {...email.form()}
                className="flex flex-col gap-5"
                resetOnSuccess
            >
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label
                                className="mb-2 block text-sm font-semibold"
                                htmlFor="email"
                            >
                                Email organisasi
                            </label>
                            <input
                                autoFocus
                                className="h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                id="email"
                                name="email"
                                required
                                type="email"
                            />
                            {errors.email && (
                                <p className="mt-2 text-sm text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>
                        <button
                            className="h-12 rounded-xl bg-blue-600 font-bold text-white disabled:opacity-60"
                            disabled={processing}
                        >
                            Kirim tautan pemulihan
                        </button>
                    </>
                )}
            </Form>
            <Link
                className="mt-6 block text-center text-sm font-semibold text-blue-600"
                href={login.url()}
            >
                Kembali ke halaman masuk
            </Link>
        </AuthLayout>
    );
}
