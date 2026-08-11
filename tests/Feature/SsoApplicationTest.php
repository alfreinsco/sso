<?php

use App\Models\SsoApplication;
use App\Models\User;

test('authenticated users may filter registered applications', function () {
    $user = User::factory()->administrator()->create();
    SsoApplication::factory()->create(['name' => 'Portal Keuangan', 'status' => 'active']);
    SsoApplication::factory()->create(['name' => 'Aplikasi Lapangan', 'status' => 'inactive']);

    $this->actingAs($user)
        ->get(route('applications.index', ['search' => 'Keuangan', 'status' => 'active']))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('applications/index')
            ->has('applications.data', 1)
            ->where('applications.data.0.name', 'Portal Keuangan'));
});

test('authenticated users may register an application', function () {
    $user = User::factory()->administrator()->create();

    $this->actingAs($user)
        ->post(route('applications.store'), [
            'name' => 'Portal Kepegawaian',
            'platform' => 'web',
            'protocol' => 'oidc',
            'environment' => 'production',
            'redirect_uri' => 'https://pegawai.example.com/auth/callback',
            'owner_name' => 'Tim SDM',
            'owner_email' => 'sdm@example.com',
        ])
        ->assertRedirect();

    $application = SsoApplication::query()->where('name', 'Portal Kepegawaian')->firstOrFail();

    expect($application->client_id)->toBe($application->oauth_client_id)
        ->and($application->redirect_uris)->toBe(['https://pegawai.example.com/auth/callback']);
});

test('csv export honors explicit selection', function () {
    $user = User::factory()->create();
    $included = SsoApplication::factory()->create(['name' => 'Included App']);
    SsoApplication::factory()->create(['name' => 'Excluded App']);

    $response = $this->actingAs($user)->get(route('applications.export', [
        'selection_mode' => 'explicit',
        'selected_ids' => [$included->id],
    ]));

    $response->assertSuccessful();

    expect($response->streamedContent())
        ->toContain('Included App')
        ->not->toContain('Excluded App');
});
