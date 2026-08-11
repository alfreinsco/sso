<?php

namespace App\Actions;

use App\Models\SsoApplication;
use Illuminate\Support\Str;
use Laravel\Passport\Client;
use Laravel\Passport\ClientRepository;

class SyncSsoClient
{
    public function __construct(private ClientRepository $clients) {}

    public function handle(SsoApplication $application): Client
    {
        $client = $application->relationLoaded('oauthClient')
            ? $application->getRelation('oauthClient')
            : $application->oauthClient()->first();
        $confidential = $application->client_type === 'confidential';
        $grantTypes = ['authorization_code', 'refresh_token'];

        if ($application->device_flow_enabled) {
            $grantTypes[] = 'urn:ietf:params:oauth:grant-type:device_code';
        }

        if ($client === null) {
            $client = $this->clients->createAuthorizationCodeGrantClient(
                name: $application->name,
                redirectUris: $application->redirect_uris,
                confidential: $confidential,
                enableDeviceFlow: $application->device_flow_enabled,
            );
        } else {
            $attributes = [
                'name' => $application->name,
                'redirect_uris' => $application->redirect_uris,
                'grant_types' => $grantTypes,
                'revoked' => $application->status === 'inactive',
            ];

            if ($confidential !== $client->confidential()) {
                $attributes['secret'] = $confidential ? Str::random(40) : null;
            }

            $client->forceFill($attributes)->save();
        }

        $application->forceFill([
            'oauth_client_id' => $client->getKey(),
            'client_id' => (string) $client->getKey(),
        ])->save();

        return $client;
    }
}
