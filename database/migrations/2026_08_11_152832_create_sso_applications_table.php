<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('sso_applications', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('client_id')->unique();
            $table->string('platform')->index();
            $table->string('protocol')->index();
            $table->string('environment')->index();
            $table->string('status')->index();
            $table->json('redirect_uris');
            $table->string('owner_name');
            $table->string('owner_email');
            $table->unsignedInteger('successful_logins_24h')->default(0);
            $table->unsignedInteger('failed_logins_24h')->default(0);
            $table->decimal('uptime_percent', 5, 2)->default(100);
            $table->timestamp('last_used_at')->nullable()->index();
            $table->timestamps();

            $table->index(['status', 'last_used_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sso_applications');
    }
};
