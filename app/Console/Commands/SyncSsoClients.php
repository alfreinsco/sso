<?php

namespace App\Console\Commands;

use App\Actions\SyncSsoClient;
use App\Models\SsoApplication;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:sync-sso-clients {--force : Synchronize clients that already have OAuth links}')]
#[Description('Create or synchronize Passport clients for registered SSO applications')]
class SyncSsoClients extends Command
{
    public function handle(SyncSsoClient $syncClient): int
    {
        $query = SsoApplication::query()->orderBy('id');

        if (! $this->option('force')) {
            $query->whereNull('oauth_client_id');
        }

        $count = 0;

        $query->eachById(function (SsoApplication $application) use ($syncClient, &$count): void {
            if ($application->protocol === 'saml') {
                $this->components->warn("Skipped {$application->name}: SAML is not supported.");

                return;
            }

            if ($application->allowed_scopes === null) {
                $application->forceFill([
                    'client_type' => $application->platform === 'mobile' ? 'public' : 'confidential',
                    'allowed_scopes' => ['openid', 'profile', 'email'],
                ])->save();
            }

            $client = $syncClient->handle($application);
            $count++;
            $this->components->twoColumnDetail($application->name, (string) $client->getKey());

            if ($client->plain_secret !== null) {
                $this->components->warn("Store this one-time secret securely: {$client->plain_secret}");
            }
        });

        $this->components->info("Synchronized {$count} application clients.");

        return self::SUCCESS;
    }
}
