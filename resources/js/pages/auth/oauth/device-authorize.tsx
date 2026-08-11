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
    client: { name: string };
    scopes: Array<{ id: string; description: string }>;
};
export default function DeviceAuthorize({
    authorization,
    client,
    scopes,
}: Props) {
    const fields = (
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
            title={`Hubungkan ${client.name}`}
            description="Pastikan Anda mengenali perangkat sebelum memberikan akses."
        >
            <ul className="mb-5 grid gap-2">
                {scopes.map((scope) => (
                    <li
                        className="rounded-xl bg-slate-100 p-3 text-sm"
                        key={scope.id}
                    >
                        <strong>{scope.id}</strong> — {scope.description}
                    </li>
                ))}
            </ul>
            <div className="grid grid-cols-2 gap-3">
                <Form action={authorization.denyUrl} method="delete">
                    {fields}
                    <button className="h-12 w-full rounded-xl border border-slate-300 font-bold">
                        Tolak
                    </button>
                </Form>
                <Form action={authorization.approveUrl} method="post">
                    {fields}
                    <button className="h-12 w-full rounded-xl bg-blue-600 font-bold text-white">
                        Izinkan
                    </button>
                </Form>
            </div>
        </AuthLayout>
    );
}
