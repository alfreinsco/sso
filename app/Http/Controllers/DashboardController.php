<?php

namespace App\Http\Controllers;

use App\Models\SsoApplication;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $applications = SsoApplication::query()
            ->select([
                'id',
                'name',
                'platform',
                'protocol',
                'status',
                'successful_logins_24h',
                'failed_logins_24h',
                'uptime_percent',
                'last_used_at',
            ])
            ->get();

        $successfulLogins = $applications->sum('successful_logins_24h');
        $failedLogins = $applications->sum('failed_logins_24h');
        $totalAttempts = $successfulLogins + $failedLogins;

        return Inertia::render('dashboard', [
            'metrics' => [
                'applications' => $applications->count(),
                'activeApplications' => $applications->where('status', 'active')->count(),
                'users' => User::query()->count(),
                'successfulLogins' => $successfulLogins,
                'failedLogins' => $failedLogins,
                'successRate' => $totalAttempts > 0
                    ? round(($successfulLogins / $totalAttempts) * 100, 1)
                    : 100,
            ],
            'applicationTraffic' => $applications
                ->sortByDesc('successful_logins_24h')
                ->take(6)
                ->values(),
            'recentApplications' => $applications
                ->sortByDesc('last_used_at')
                ->take(5)
                ->values(),
        ]);
    }
}
