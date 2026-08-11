<?php

namespace App\Entities;

use App\Models\User;
use League\OAuth2\Server\Entities\Traits\EntityTrait;
use OpenIDConnect\Claims\Traits\WithClaims;
use OpenIDConnect\Entities\Traits\WithCustomPermittedFor;
use OpenIDConnect\Interfaces\IdentityEntityInterface;

class IdentityEntity implements IdentityEntityInterface
{
    use EntityTrait;
    use WithClaims;
    use WithCustomPermittedFor;

    private User $user;

    public function setIdentifier($identifier): void
    {
        $this->identifier = $identifier;
        $this->user = User::query()->findOrFail($identifier);
    }

    /**
     * @param  array<int, string>  $scopes
     * @return array<string, bool|int|string|null>
     */
    public function getClaims(array $scopes = []): array
    {
        return [
            'name' => $this->user->name,
            'preferred_username' => $this->user->email,
            'email' => $this->user->email,
            'email_verified' => $this->user->hasVerifiedEmail(),
            'locale' => $this->user->locale,
            'zoneinfo' => $this->user->timezone,
            'updated_at' => $this->user->updated_at?->getTimestamp(),
            'role' => $this->user->role->value,
        ];
    }
}
