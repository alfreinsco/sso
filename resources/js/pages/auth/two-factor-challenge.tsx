import { Form } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '@/layouts/auth-layout';
import { store } from '@/routes/two-factor/login';

export default function TwoFactorChallenge() {
    const [recovery, setRecovery] = useState(false);

    return (
        <AuthLayout
            title="Verifikasi dua langkah"
            description="Masukkan kode autentikator atau gunakan salah satu recovery code Anda."
        >
            <Form
                {...store.form()}
                className="flex flex-col gap-5"
                resetOnSuccess
            >
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label
                                className="mb-2 block text-sm font-semibold"
                                htmlFor={recovery ? 'recovery_code' : 'code'}
                            >
                                {recovery
                                    ? 'Recovery code'
                                    : 'Kode autentikator'}
                            </label>
                            <input
                                autoFocus
                                className="h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                                id={recovery ? 'recovery_code' : 'code'}
                                inputMode={recovery ? 'text' : 'numeric'}
                                name={recovery ? 'recovery_code' : 'code'}
                                required
                            />
                            {(errors.code || errors.recovery_code) && (
                                <p className="mt-2 text-sm text-red-600">
                                    {errors.code || errors.recovery_code}
                                </p>
                            )}
                        </div>
                        <button
                            className="h-12 rounded-xl bg-blue-600 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                            disabled={processing}
                        >
                            Verifikasi identitas
                        </button>
                        <button
                            className="min-h-11 text-sm font-semibold text-blue-600"
                            onClick={() => setRecovery((value) => !value)}
                            type="button"
                        >
                            {recovery
                                ? 'Gunakan kode autentikator'
                                : 'Gunakan recovery code'}
                        </button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
