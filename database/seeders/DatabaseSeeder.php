<?php

namespace Database\Seeders;

use App\Models\SsoApplication;
use App\Models\User;
use App\UserRole;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $demoEmail = config('auth.demo.email');
        $administrator = User::query()->where('email', $demoEmail)->first();

        if ($administrator === null) {
            $administrator = User::factory()->create();
        }

        $administrator->forceFill([
            'name' => 'Administrator '.config('app.name'),
            'email' => $demoEmail,
            'role' => UserRole::SuperAdmin,
            'email_verified_at' => now(),
        ])->save();

        if (! SsoApplication::query()->exists()) {
            SsoApplication::factory(18)->create();
        }
    }
}
