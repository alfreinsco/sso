<?php

use App\Http\Controllers\AuditEventController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\SecurityController;
use App\Http\Controllers\SsoApplicationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserSessionController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

Route::get('/health', HealthController::class)->name('health');

Route::middleware(['auth', 'active', 'verified'])->group(function (): void {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::get('/applications', [SsoApplicationController::class, 'index'])->name('applications.index');
    Route::post('/applications', [SsoApplicationController::class, 'store'])->name('applications.store');
    Route::get('/applications/export', [SsoApplicationController::class, 'export'])->name('applications.export');
    Route::put('/applications/{application}', [SsoApplicationController::class, 'update'])->name('applications.update');
    Route::post('/applications/{application}/rotate-secret', [SsoApplicationController::class, 'rotateSecret'])->name('applications.rotate-secret');
    Route::post('/applications/{application}/revoke', [SsoApplicationController::class, 'revoke'])->name('applications.revoke');
    Route::post('/applications/{application}/reactivate', [SsoApplicationController::class, 'reactivate'])->name('applications.reactivate');

    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');

    Route::get('/security', SecurityController::class)->name('security.index');
    Route::delete('/security/sessions/{session}', [UserSessionController::class, 'destroy'])->name('security.sessions.destroy');

    Route::get('/audit', AuditEventController::class)->name('audit.index');
});
