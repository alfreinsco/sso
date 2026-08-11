<?php

namespace App;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case Admin = 'admin';
    case Auditor = 'auditor';
    case User = 'user';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Administrator',
            self::Admin => 'Administrator',
            self::Auditor => 'Auditor',
            self::User => 'Pengguna',
        };
    }

    public function canManageUsers(): bool
    {
        return in_array($this, [self::SuperAdmin, self::Admin], true);
    }

    public function canManageApplications(): bool
    {
        return in_array($this, [self::SuperAdmin, self::Admin], true);
    }

    public function canViewAudit(): bool
    {
        return in_array($this, [self::SuperAdmin, self::Admin, self::Auditor], true);
    }
}
