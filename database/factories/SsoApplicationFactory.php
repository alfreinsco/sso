<?php

namespace Database\Factories;

use App\Models\SsoApplication;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<SsoApplication>
 */
class SsoApplicationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->company().' Portal';

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 999),
            'client_id' => 'nxs_'.Str::lower(Str::random(24)),
            'platform' => fake()->randomElement(['web', 'mobile']),
            'protocol' => fake()->randomElement(['oidc', 'oauth2', 'saml']),
            'environment' => fake()->randomElement(['production', 'staging', 'development']),
            'status' => fake()->randomElement(['active', 'active', 'active', 'maintenance', 'inactive']),
            'redirect_uris' => [fake()->url().'/auth/callback'],
            'owner_name' => fake()->name(),
            'owner_email' => fake()->companyEmail(),
            'successful_logins_24h' => fake()->numberBetween(80, 4800),
            'failed_logins_24h' => fake()->numberBetween(0, 90),
            'uptime_percent' => fake()->randomFloat(2, 98.5, 100),
            'last_used_at' => fake()->optional(0.9)->dateTimeBetween('-2 days'),
        ];
    }
}
