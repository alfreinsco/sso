<?php

use App\Models\SsoApplication;
use App\Models\User;

test('guests are redirected from the dashboard', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('authenticated users may view dashboard metrics', function () {
    $user = User::factory()->create();
    SsoApplication::factory()->count(3)->create([
        'successful_logins_24h' => 100,
        'failed_logins_24h' => 5,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('metrics.applications', 3)
            ->where('metrics.successfulLogins', 300)
            ->where('metrics.failedLogins', 15));
});
