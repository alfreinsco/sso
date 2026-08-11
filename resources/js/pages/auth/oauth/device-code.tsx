import { Form } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';
import { authorize } from '@/routes/passport/device/authorizations';
export default function DeviceCode() {
    return (
        <AuthLayout
            title="Hubungkan perangkat"
            description="Masukkan kode yang tampil pada TV, CLI, atau perangkat tanpa browser."
        >
            <Form {...authorize.form()} className="flex flex-col gap-4">
                <label className="grid gap-2 text-sm font-semibold">
                    Kode perangkat
                    <input
                        autoFocus
                        className="h-14 rounded-xl border border-slate-300 px-4 text-center font-mono text-xl tracking-[.3em] uppercase"
                        maxLength={8}
                        name="user_code"
                        required
                    />
                </label>
                <button className="h-12 rounded-xl bg-blue-600 font-bold text-white">
                    Lanjutkan
                </button>
            </Form>
        </AuthLayout>
    );
}
