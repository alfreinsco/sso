import { Form } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';
import { update } from '@/routes/password';

type Props = { email: string; token: string };
export default function ResetPassword({ email, token }: Props) {
    return (
        <AuthLayout
            title="Buat kata sandi baru"
            description="Gunakan kata sandi unik yang belum pernah dipakai pada layanan lain."
        >
            <Form {...update.form()} className="flex flex-col gap-5">
                {({ errors, processing }) => (
                    <>
                        <input name="token" type="hidden" value={token} />
                        <div>
                            <label
                                className="mb-2 block text-sm font-semibold"
                                htmlFor="email"
                            >
                                Email
                            </label>
                            <input
                                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-100 px-4"
                                id="email"
                                name="email"
                                readOnly
                                type="email"
                                value={email}
                            />
                            {errors.email && (
                                <p className="mt-2 text-sm text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>
                        {[
                            ['password', 'Kata sandi baru'],
                            ['password_confirmation', 'Konfirmasi kata sandi'],
                        ].map(([name, label]) => (
                            <div key={name}>
                                <label
                                    className="mb-2 block text-sm font-semibold"
                                    htmlFor={name}
                                >
                                    {label}
                                </label>
                                <input
                                    className="h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                    id={name}
                                    name={name}
                                    required
                                    type="password"
                                />
                                {errors[name] && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {errors[name]}
                                    </p>
                                )}
                            </div>
                        ))}
                        <button
                            className="h-12 rounded-xl bg-blue-600 font-bold text-white disabled:opacity-60"
                            disabled={processing}
                        >
                            Simpan kata sandi
                        </button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
