<?php

use App\Models\User;

test('suspended users cannot authenticate', function () {
    $user = User::factory()->suspended()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('password reset page is available', function () {
    $this->get(route('password.request'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('auth/forgot-password'));
});
