<?php

use App\Models\User;
use App\UserRole;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;

test('administrators may invite users', function () {
    Notification::fake();
    $administrator = User::factory()->administrator()->create();

    $this->actingAs($administrator)->post(route('users.store'), [
        'name' => 'Pengguna Baru',
        'email' => 'baru@example.com',
        'role' => UserRole::User->value,
    ])->assertRedirect();

    $user = User::query()->where('email', 'baru@example.com')->firstOrFail();
    Notification::assertSentTo($user, ResetPassword::class);
});

test('the last active super administrator cannot be demoted', function () {
    $superAdmin = User::factory()->superAdministrator()->create();

    $this->actingAs($superAdmin)->put(route('users.update', $superAdmin), [
        'name' => $superAdmin->name,
        'role' => UserRole::Admin->value,
        'status' => 'active',
        'locale' => 'id',
        'timezone' => 'Asia/Jayapura',
    ])->assertSessionHasErrors('role');
});
