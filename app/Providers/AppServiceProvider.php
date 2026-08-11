<?php

namespace App\Providers;

use App\Listeners\AuthEventSubscriber;
use App\Models\SsoApplication;
use App\Models\User;
use App\Policies\SsoApplicationPolicy;
use App\Policies\UserPolicy;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterval;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Passport\Passport;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        Model::shouldBeStrict(! app()->isProduction());

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );

        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(SsoApplication::class, SsoApplicationPolicy::class);
        Gate::define('viewAudit', fn (User $user): bool => $user->role->canViewAudit());
        Event::subscribe(AuthEventSubscriber::class);

        Passport::tokensCan([
            ...config('openid.passport.tokens_can'),
            'apps:read' => 'Read registered application metadata',
            'sessions:read' => 'Read active session metadata',
        ]);
        Passport::tokensExpireIn(CarbonInterval::minutes(15));
        Passport::refreshTokensExpireIn(CarbonInterval::days(30));
        Passport::personalAccessTokensExpireIn(CarbonInterval::days(90));
        Passport::authorizationView(function (array $parameters) {
            $query = $parameters['request']->getQueryParams();

            return Inertia::render('auth/oauth/authorize', [
                'authorization' => [
                    'approveUrl' => route('passport.authorizations.approve'),
                    'denyUrl' => route('passport.authorizations.deny'),
                    'authToken' => $parameters['authToken'],
                    'clientId' => $parameters['client']->getKey(),
                    'state' => $query['state'] ?? null,
                ],
                'client' => [
                    'id' => $parameters['client']->getKey(),
                    'name' => $parameters['client']->name,
                    'redirectUris' => $parameters['client']->redirect_uris,
                    'confidential' => $parameters['client']->confidential(),
                ],
                'scopes' => collect($parameters['scopes'])
                    ->map(fn ($scope): array => [
                        'id' => $scope->id,
                        'description' => $scope->description,
                    ])
                    ->values(),
            ]);
        });

        Passport::deviceUserCodeView(fn () => Inertia::render('auth/oauth/device-code'));
        Passport::deviceAuthorizationView(function (array $parameters) {
            return Inertia::render('auth/oauth/device-authorize', [
                'authorization' => [
                    'approveUrl' => route('passport.device.authorizations.approve'),
                    'denyUrl' => route('passport.device.authorizations.deny'),
                    'authToken' => $parameters['authToken'],
                    'clientId' => $parameters['client']->getKey(),
                    'state' => $parameters['request']->getQueryParams()['state'] ?? null,
                ],
                'client' => ['name' => $parameters['client']->name],
                'scopes' => collect($parameters['scopes'])->map(fn ($scope): array => [
                    'id' => $scope->id,
                    'description' => $scope->description,
                ])->values(),
            ]);
        });
    }
}
