<?php

namespace App\Http\Controllers;

use App\Models\UserSession;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SecurityController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('security/index', [
            'security' => [
                'twoFactorEnabled' => $user->two_factor_secret !== null,
                'twoFactorConfirmed' => $user->two_factor_confirmed_at !== null,
                'passkeys' => $user->passkeys()
                    ->latest('last_used_at')
                    ->get()
                    ->map(fn ($passkey): array => [
                        'id' => $passkey->getKey(),
                        'name' => $passkey->name,
                        'lastUsedAt' => $passkey->last_used_at?->toIso8601String(),
                        'createdAt' => $passkey->created_at?->toIso8601String(),
                    ]),
                'sessions' => UserSession::query()
                    ->where('user_id', $user->getKey())
                    ->orderByDesc('last_activity')
                    ->get()
                    ->map(fn (UserSession $session): array => UserSessionController::serialize($session, $request)),
            ],
        ]);
    }
}
