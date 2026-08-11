<?php

namespace App\Http\Controllers;

use App\Actions\RecordAuditEvent;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Requests\UserIndexRequest;
use App\Models\User;
use App\UserRole;
use App\UserStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(UserIndexRequest $request): Response
    {
        $filters = $request->validated();
        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';
        $perPage = (int) ($filters['per_page'] ?? 10);

        $users = User::query()
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($filters['role'] ?? null, fn (Builder $query, string $role) => $query->where('role', $role))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString()
            ->through(fn (User $user): array => $this->serializeUser($user));

        return Inertia::render('users/index', [
            'users' => $users,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'role' => $filters['role'] ?? '',
                'status' => $filters['status'] ?? '',
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
            ],
            'roles' => collect(UserRole::cases())->map(fn (UserRole $role): array => [
                'value' => $role->value,
                'label' => $role->label(),
            ]),
            'statuses' => collect(UserStatus::cases())->map(fn (UserStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ]),
        ]);
    }

    public function store(StoreUserRequest $request, RecordAuditEvent $audit): RedirectResponse
    {
        $validated = $request->validated();

        if ($validated['role'] === UserRole::SuperAdmin->value && ! $request->user()->isSuperAdmin()) {
            throw ValidationException::withMessages(['role' => 'Hanya super administrator yang dapat menambahkan super administrator.']);
        }

        $user = User::query()->create([
            ...$validated,
            'password' => Str::password(64),
            'status' => UserStatus::Active,
            'invited_at' => now(),
        ]);

        $status = Password::sendResetLink(['email' => $user->email]);
        $audit->handle('user.invited', $request->user(), $user, ['role' => $user->role->value]);

        return back()->with(
            $status === Password::RESET_LINK_SENT ? 'success' : 'error',
            $status === Password::RESET_LINK_SENT
                ? 'Undangan berhasil dikirim ke '.$user->email.'.'
                : 'Pengguna dibuat, tetapi email undangan belum dapat dikirim.',
        );
    }

    public function update(UpdateUserRequest $request, User $user, RecordAuditEvent $audit): RedirectResponse
    {
        $validated = $request->validated();

        if ($request->user()->is($user) && $validated['status'] === UserStatus::Suspended->value) {
            throw ValidationException::withMessages(['status' => 'Anda tidak dapat menangguhkan akun sendiri.']);
        }

        if ($validated['role'] === UserRole::SuperAdmin->value && ! $request->user()->isSuperAdmin()) {
            throw ValidationException::withMessages(['role' => 'Hanya super administrator yang dapat menetapkan peran ini.']);
        }

        if ($user->isSuperAdmin() && ($validated['role'] !== UserRole::SuperAdmin->value || $validated['status'] !== UserStatus::Active->value)) {
            $hasAnotherSuperAdmin = User::query()
                ->where('role', UserRole::SuperAdmin)
                ->where('status', UserStatus::Active)
                ->whereKeyNot($user->getKey())
                ->exists();

            if (! $hasAnotherSuperAdmin) {
                throw ValidationException::withMessages(['role' => 'Minimal satu super administrator aktif harus dipertahankan.']);
            }
        }

        $before = $user->only(['name', 'role', 'status', 'locale', 'timezone']);
        $user->update($validated);

        if ($user->status === UserStatus::Suspended) {
            $this->revokeAccess($user);
        }

        $audit->handle('user.updated', $request->user(), $user, [
            'before' => $before,
            'after' => $user->only(['name', 'role', 'status', 'locale', 'timezone']),
        ]);

        return back()->with('success', 'Pengguna berhasil diperbarui.');
    }

    private function revokeAccess(User $user): void
    {
        DB::table('sessions')->where('user_id', $user->getKey())->delete();
        $user->tokens()->with('refreshToken')->get()->each(function ($token): void {
            $token->refreshToken?->revoke();
            $token->revoke();
        });
    }

    /** @return array<string, mixed> */
    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->getKey(),
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role->value,
            'roleLabel' => $user->role->label(),
            'status' => $user->status->value,
            'statusLabel' => $user->status->label(),
            'locale' => $user->locale,
            'timezone' => $user->timezone,
            'emailVerified' => $user->hasVerifiedEmail(),
            'lastLoginAt' => $user->last_login_at?->toIso8601String(),
            'createdAt' => $user->created_at?->toIso8601String(),
        ];
    }
}
