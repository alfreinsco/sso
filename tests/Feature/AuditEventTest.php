<?php

use App\Models\AuditEvent;
use App\Models\User;
use App\UserRole;

test('auditors may view audit events', function () {
    $auditor = User::factory()->create(['role' => UserRole::Auditor]);
    AuditEvent::factory()->create(['action' => 'auth.login']);

    $this->actingAs($auditor)
        ->get(route('audit.index'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('audit/index')->has('events.data', 1));
});

test('regular users may not view audit events', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('audit.index'))
        ->assertForbidden();
});
