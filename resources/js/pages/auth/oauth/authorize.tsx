import { Form } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';

type Props = {
    authorization: {
        approveUrl: string;
        denyUrl: string;
        authToken: string;
        clientId: string;
        state?: string | null;
    };
    client: { name: string; confidential: boolean };
    scopes: Array<{ id: string; description: string }>;
};
export default function Authorize({ authorization, client, scopes }: Props) {
    const hidden = (
        <>
            <input
                name="state"
                type="hidden"
                value={authorization.state ?? ''}
            />
            <input
                name="client_id"
                type="hidden"
                value={authorization.clientId}
            />
            <input
                name="auth_token"
                type="hidden"
                value={authorization.authToken}
            />
        </>
    );

    return (
        <AuthLayout
            eyebrow="Permintaan Akses"
            title={client.name}
            description="Aplikasi ini meminta izin untuk mengakses identitas Anda."
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                    Izin yang diminta
                </p>
                <ul className="mt-4 flex flex-col gap-3">
                    {scopes.map((scope) => (
                        <li
                            className="rounded-xl bg-slate-50 p-3"
                            key={scope.id}
                        >
                            <p className="font-semibold text-slate-900">
                                {scope.id}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {scope.description}
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Form action={authorization.denyUrl} method="delete">
                    {hidden}
                    <button className="h-12 w-full rounded-xl border border-slate-300 font-bold text-slate-700">
                        Tolak
                    </button>
                </Form>
                <Form action={authorization.approveUrl} method="post">
                    {hidden}
                    <button className="h-12 w-full rounded-xl bg-blue-600 font-bold text-white">
                        Izinkan akses
                    </button>
                </Form>
            </div>
        </AuthLayout>
    );
}
