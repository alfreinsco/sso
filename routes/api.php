<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Passport\Http\Middleware\CheckTokenForAnyScope;

Route::middleware(['auth:api', 'active', CheckTokenForAnyScope::using('openid', 'profile', 'email', 'roles')])
    ->get('/me', function (Request $request): array {
        $user = $request->user();

        return [
            'sub' => (string) $user->getAuthIdentifier(),
            'name' => $user->name,
            'email' => $user->email,
            'email_verified' => $user->hasVerifiedEmail(),
            'role' => $user->role->value,
            'locale' => $user->locale,
            'zoneinfo' => $user->timezone,
        ];
    })
    ->name('api.me');
