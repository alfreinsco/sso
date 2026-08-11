import { Form } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    return (
        <AuthLayout
            title="Konfirmasi kata sandi"
            description="Tindakan sensitif ini memerlukan verifikasi ulang identitas Anda."
        >
            <Form {...store.form()}>
                {({ errors, processing }) => (
                    <div className="flex flex-col gap-5">
                        <div>
                            <label
                                className="mb-2 block text-sm font-semibold"
                                htmlFor="password"
                            >
                                Kata sandi
                            </label>
                            <input
                                autoFocus
                                className="h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                id="password"
                                name="password"
                                required
                                type="password"
                            />
                            {errors.password && (
                                <p className="mt-2 text-sm text-red-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>
                        <button
                            className="h-12 rounded-xl bg-blue-600 font-bold text-white disabled:opacity-60"
                            disabled={processing}
                        >
                            Konfirmasi dan lanjutkan
                        </button>
                    </div>
                )}
            </Form>
        </AuthLayout>
    );
}
