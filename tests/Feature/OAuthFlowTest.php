<?php

use App\Models\User;
use Laravel\Passport\Passport;

test('openid discovery document is available', function () {
    $this->getJson(route('openid.discovery'))
        ->assertSuccessful()
        ->assertJsonStructure(['issuer', 'authorization_endpoint', 'token_endpoint', 'jwks_uri']);
});

test('profile api requires a passport scope', function () {
    Passport::actingAs(User::factory()->create(), ['profile']);

    $this->getJson(route('api.me'))
        ->assertSuccessful()
        ->assertJsonStructure(['sub', 'name', 'email', 'role']);
});
