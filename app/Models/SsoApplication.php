<?php

namespace App\Models;

use Database\Factories\SsoApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Laravel\Passport\Client;

/**
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property string $slug
 * @property string $client_id
 * @property string|null $oauth_client_id
 * @property string $client_type
 * @property bool $device_flow_enabled
 * @property array<int, string>|null $allowed_scopes
 * @property string $platform
 * @property string $protocol
 * @property string $environment
 * @property string $status
 * @property array<int, string> $redirect_uris
 * @property string $owner_name
 * @property string $owner_email
 * @property int $successful_logins_24h
 * @property int $failed_logins_24h
 * @property string $uptime_percent
 * @property Carbon|null $last_used_at
 * @property Carbon|null $created_at
 */
#[Fillable([
    'name',
    'description',
    'slug',
    'client_id',
    'oauth_client_id',
    'client_type',
    'device_flow_enabled',
    'allowed_scopes',
    'platform',
    'protocol',
    'environment',
    'status',
    'redirect_uris',
    'owner_name',
    'owner_email',
    'successful_logins_24h',
    'failed_logins_24h',
    'uptime_percent',
    'last_used_at',
])]
class SsoApplication extends Model
{
    /** @use HasFactory<SsoApplicationFactory> */
    use HasFactory;

    use SoftDeletes;

    /**
     * @return BelongsTo<Client, $this>
     */
    public function oauthClient(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'oauth_client_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'redirect_uris' => 'array',
            'allowed_scopes' => 'array',
            'device_flow_enabled' => 'boolean',
            'last_used_at' => 'datetime',
        ];
    }
}
