<?php

use App\Models\User;

test('users may view their security settings', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('security.index'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('security/index')->has('security.passkeys')->has('security.sessions'));
});

test('suspended users cannot access security settings', function () {
    $this->actingAs(User::factory()->suspended()->create())
        ->get(route('security.index'))
        ->assertRedirect(route('login'));
});
