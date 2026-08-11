<?php

namespace App\Http\Controllers;

use App\Actions\RecordAuditEvent;
use App\Actions\SyncSsoClient;
use App\Http\Requests\ApplicationExportRequest;
use App\Http\Requests\ApplicationIndexRequest;
use App\Http\Requests\RotateClientSecretRequest;
use App\Http\Requests\StoreSsoApplicationRequest;
use App\Http\Requests\UpdateSsoApplicationRequest;
use App\Models\SsoApplication;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Passport\ClientRepository;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SsoApplicationController extends Controller
{
    public function index(ApplicationIndexRequest $request): Response
    {
        $filters = $request->validated();
        $sort = $filters['sort'] ?? 'last_used_at';
        $direction = $filters['direction'] ?? 'desc';
        $perPage = (int) ($filters['per_page'] ?? 10);

        $applications = $this->filteredQuery($filters)
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString()
            ->through(fn (SsoApplication $application): array => $this->serializeApplication($application));

        return Inertia::render('applications/index', [
            'applications' => $applications,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
                'platform' => $filters['platform'] ?? '',
                'protocol' => $filters['protocol'] ?? '',
                'environment' => $filters['environment'] ?? '',
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
                'visible_columns' => $filters['visible_columns'] ?? '',
            ],
            'availableScopes' => collect(config('openid.passport.tokens_can'))
                ->merge([
                    'apps:read' => 'Read registered application metadata',
                    'sessions:read' => 'Read active session metadata',
                ])
                ->map(fn (string $description, string $value): array => compact('value', 'description'))
                ->values(),
        ]);
    }

    public function store(StoreSsoApplicationRequest $request, SyncSsoClient $syncClient, RecordAuditEvent $audit): RedirectResponse
    {
        $validated = $request->validated();

        [$application, $client] = DB::transaction(function () use ($validated, $syncClient): array {
            $application = SsoApplication::query()->create([
                ...Arr::except($validated, ['redirect_uri']),
                'slug' => $this->uniqueSlug($validated['name']),
                'client_id' => 'pending_'.Str::random(32),
                'status' => 'active',
                'last_used_at' => null,
            ]);

            return [$application, $syncClient->handle($application)];
        });

        $audit->handle('application.created', $request->user(), $application, [
            'client_type' => $application->client_type,
            'protocol' => $application->protocol,
        ]);

        return back()
            ->with('success', 'Aplikasi dan OAuth client berhasil didaftarkan.')
            ->with('client_secret', $client->plain_secret);
    }

    public function update(
        UpdateSsoApplicationRequest $request,
        SsoApplication $application,
        SyncSsoClient $syncClient,
        RecordAuditEvent $audit,
    ): RedirectResponse {
        $before = $application->only([
            'name', 'description', 'platform', 'protocol', 'environment', 'client_type',
            'device_flow_enabled', 'redirect_uris', 'allowed_scopes', 'owner_name', 'owner_email',
        ]);

        $client = DB::transaction(function () use ($request, $application, $syncClient) {
            $application->update($request->validated());

            return $syncClient->handle($application->fresh());
        });

        $audit->handle('application.updated', $request->user(), $application, [
            'before' => $before,
            'after' => $application->fresh()->only(array_keys($before)),
        ]);

        return back()
            ->with('success', 'Konfigurasi aplikasi berhasil diperbarui.')
            ->with('client_secret', $client->plain_secret);
    }

    public function rotateSecret(
        RotateClientSecretRequest $request,
        SsoApplication $application,
        ClientRepository $clients,
        RecordAuditEvent $audit,
    ): RedirectResponse {
        if ($application->client_type !== 'confidential' || $application->oauthClient === null) {
            throw ValidationException::withMessages([
                'current_password' => 'Secret hanya tersedia untuk confidential client.',
            ]);
        }

        $clients->regenerateSecret($application->oauthClient);
        $audit->handle('application.secret_rotated', $request->user(), $application);

        return back()
            ->with('success', 'Client secret berhasil dirotasi. Secret lama langsung tidak berlaku.')
            ->with('client_secret', $application->oauthClient->plain_secret);
    }

    public function revoke(SsoApplication $application, ClientRepository $clients, RecordAuditEvent $audit): RedirectResponse
    {
        $this->authorize('delete', $application);

        DB::transaction(function () use ($application, $clients): void {
            if ($application->oauthClient !== null) {
                $clients->delete($application->oauthClient);
            }

            $application->update(['status' => 'inactive']);
        });

        $audit->handle('application.revoked', request()->user(), $application);

        return back()->with('success', 'Aplikasi dinonaktifkan dan seluruh tokennya dicabut.');
    }

    public function reactivate(SsoApplication $application, RecordAuditEvent $audit): RedirectResponse
    {
        $this->authorize('restore', $application);

        DB::transaction(function () use ($application): void {
            $application->oauthClient?->forceFill(['revoked' => false])->save();
            $application->update(['status' => 'active']);
        });

        $audit->handle('application.reactivated', request()->user(), $application);

        return back()->with('success', 'Aplikasi berhasil diaktifkan kembali.');
    }

    public function export(ApplicationExportRequest $request): StreamedResponse
    {
        $filters = $request->validated();
        $query = $this->filteredQuery($filters)->orderBy('name');

        if (($filters['selection_mode'] ?? null) === 'explicit') {
            $query->whereIn('id', $filters['selected_ids'] ?? []);
        }

        if (($filters['selection_mode'] ?? null) === 'all' && filled($filters['excluded_ids'] ?? [])) {
            $query->whereNotIn('id', $filters['excluded_ids']);
        }

        return response()->streamDownload(function () use ($query): void {
            $output = fopen('php://output', 'w');

            if ($output === false) {
                return;
            }

            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, [
                'Nama aplikasi', 'Client ID', 'Tipe client', 'Platform', 'Protokol', 'Environment',
                'Status', 'Pemilik', 'Email pemilik', 'Login berhasil 24 jam', 'Login gagal 24 jam',
                'Uptime', 'Terakhir digunakan',
            ]);

            foreach ($query->cursor() as $application) {
                fputcsv($output, [
                    $application->name,
                    $application->client_id,
                    $application->client_type,
                    strtoupper($application->platform),
                    strtoupper($application->protocol),
                    ucfirst($application->environment),
                    ucfirst($application->status),
                    $application->owner_name,
                    $application->owner_email,
                    $application->successful_logins_24h,
                    $application->failed_logins_24h,
                    $application->uptime_percent.'%',
                    $application->last_used_at?->toIso8601String(),
                ]);
            }

            fclose($output);
        }, Str::slug((string) config('app.name')).'-applications-'.now()->format('Y-m-d-His').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /** @param array<string, mixed> $filters @return Builder<SsoApplication> */
    private function filteredQuery(array $filters): Builder
    {
        return SsoApplication::query()
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('client_id', 'like', "%{$search}%")
                        ->orWhere('owner_name', 'like', "%{$search}%")
                        ->orWhere('owner_email', 'like', "%{$search}%");
                });
            })
            ->when($filters['status'] ?? null, fn (Builder $query, string $status): Builder => $query->where('status', $status))
            ->when($filters['platform'] ?? null, fn (Builder $query, string $platform): Builder => $query->where('platform', $platform))
            ->when($filters['protocol'] ?? null, fn (Builder $query, string $protocol): Builder => $query->where('protocol', $protocol))
            ->when($filters['environment'] ?? null, fn (Builder $query, string $environment): Builder => $query->where('environment', $environment));
    }

    /** @return array<string, mixed> */
    private function serializeApplication(SsoApplication $application): array
    {
        return [
            'id' => $application->id,
            'name' => $application->name,
            'description' => $application->description,
            'slug' => $application->slug,
            'client_id' => $application->client_id,
            'client_type' => $application->client_type,
            'device_flow_enabled' => $application->device_flow_enabled,
            'allowed_scopes' => $application->allowed_scopes ?? [],
            'platform' => $application->platform,
            'protocol' => $application->protocol,
            'environment' => $application->environment,
            'status' => $application->status,
            'redirect_uris' => $application->redirect_uris,
            'owner_name' => $application->owner_name,
            'owner_email' => $application->owner_email,
            'successful_logins_24h' => $application->successful_logins_24h,
            'failed_logins_24h' => $application->failed_logins_24h,
            'uptime_percent' => (float) $application->uptime_percent,
            'last_used_at' => $application->last_used_at?->toIso8601String(),
            'created_at' => $application->created_at?->toIso8601String(),
        ];
    }

    private function uniqueSlug(string $name): string
    {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $suffix = 2;

        while (SsoApplication::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }
}
