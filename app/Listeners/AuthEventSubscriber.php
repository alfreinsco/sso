<?php

namespace App\Listeners;

use App\Actions\RecordAuditEvent;
use App\Models\User;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Events\Verified;
use Illuminate\Events\Dispatcher;
use Laravel\Fortify\Events\PasswordUpdatedViaController;
use Laravel\Fortify\Events\RecoveryCodesGenerated;
use Laravel\Fortify\Events\TwoFactorAuthenticationConfirmed;
use Laravel\Fortify\Events\TwoFactorAuthenticationDisabled;
use Laravel\Fortify\Events\TwoFactorAuthenticationEnabled;
use Laravel\Passkeys\Events\PasskeyDeleted;
use Laravel\Passkeys\Events\PasskeyRegistered;
use Laravel\Passkeys\Events\PasskeyVerified;

class AuthEventSubscriber
{
    public function __construct(private RecordAuditEvent $audit) {}

    public function login(Login $event): void
    {
        if (! $event->user instanceof User) {
            return;
        }

        $event->user->forceFill([
            'last_login_at' => now(),
            'last_login_ip' => request()->ip(),
        ])->save();

        $this->audit->handle('auth.login', $event->user, $event->user, ['guard' => $event->guard]);
    }

    public function failed(Failed $event): void
    {
        $user = $event->user instanceof User ? $event->user : null;

        $this->audit->handle('auth.failed', $user, $user, [
            'guard' => $event->guard,
            'identifier' => isset($event->credentials['email']) ? mb_strtolower((string) $event->credentials['email']) : null,
        ]);
    }

    public function logout(Logout $event): void
    {
        $user = $event->user instanceof User ? $event->user : null;
        $this->audit->handle('auth.logout', $user, $user, ['guard' => $event->guard]);
    }

    public function lockout(Lockout $event): void
    {
        $this->audit->handle('auth.lockout', metadata: [
            'identifier' => mb_strtolower((string) $event->request->input('email')),
        ], request: $event->request);
    }

    public function passwordReset(PasswordReset $event): void
    {
        if ($event->user instanceof User) {
            $event->user->forceFill(['password_changed_at' => now()])->save();
            $this->audit->handle('auth.password_reset', $event->user, $event->user);
        }
    }

    public function passwordUpdated(PasswordUpdatedViaController $event): void
    {
        if ($event->user instanceof User) {
            $event->user->forceFill(['password_changed_at' => now()])->save();
            $this->audit->handle('auth.password_updated', $event->user, $event->user);
        }
    }

    public function verified(Verified $event): void
    {
        if ($event->user instanceof User) {
            $this->audit->handle('auth.email_verified', $event->user, $event->user);
        }
    }

    public function securityEvent(object $event): void
    {
        $user = $event->user instanceof User ? $event->user : null;

        if ($user === null) {
            return;
        }

        $action = match ($event::class) {
            TwoFactorAuthenticationEnabled::class => 'auth.two_factor_enabled',
            TwoFactorAuthenticationConfirmed::class => 'auth.two_factor_confirmed',
            TwoFactorAuthenticationDisabled::class => 'auth.two_factor_disabled',
            RecoveryCodesGenerated::class => 'auth.recovery_codes_regenerated',
            PasskeyRegistered::class => 'auth.passkey_registered',
            PasskeyDeleted::class => 'auth.passkey_deleted',
            PasskeyVerified::class => 'auth.passkey_verified',
        };

        if ($event instanceof PasskeyVerified) {
            $user->forceFill([
                'last_login_at' => now(),
                'last_login_ip' => request()->ip(),
            ])->save();
        }

        $metadata = property_exists($event, 'passkey') ? ['passkey_name' => $event->passkey->name] : [];
        $this->audit->handle($action, $user, $user, $metadata);
    }

    public function subscribe(Dispatcher $events): array
    {
        return [
            Login::class => 'login',
            Failed::class => 'failed',
            Logout::class => 'logout',
            Lockout::class => 'lockout',
            PasswordReset::class => 'passwordReset',
            PasswordUpdatedViaController::class => 'passwordUpdated',
            Verified::class => 'verified',
            TwoFactorAuthenticationEnabled::class => 'securityEvent',
            TwoFactorAuthenticationConfirmed::class => 'securityEvent',
            TwoFactorAuthenticationDisabled::class => 'securityEvent',
            RecoveryCodesGenerated::class => 'securityEvent',
            PasskeyRegistered::class => 'securityEvent',
            PasskeyDeleted::class => 'securityEvent',
            PasskeyVerified::class => 'securityEvent',
        ];
    }
}
