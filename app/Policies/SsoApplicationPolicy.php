<?php

namespace App\Policies;

use App\Models\SsoApplication;
use App\Models\User;

class SsoApplicationPolicy
{
    public function before(User $user): ?bool
    {
        return $user->isSuperAdmin() ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->isActive();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, SsoApplication $ssoApplication): bool
    {
        return $user->isActive();
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->role->canManageApplications();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, SsoApplication $ssoApplication): bool
    {
        return $user->role->canManageApplications();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, SsoApplication $ssoApplication): bool
    {
        return $user->role->canManageApplications();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, SsoApplication $ssoApplication): bool
    {
        return $user->role->canManageApplications();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, SsoApplication $ssoApplication): bool
    {
        return false;
    }
}
