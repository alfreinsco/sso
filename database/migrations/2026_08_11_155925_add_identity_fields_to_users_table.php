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
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('user')->index()->after('email_verified_at');
            $table->string('status')->default('active')->index()->after('role');
            $table->string('locale', 10)->default('id')->after('status');
            $table->string('timezone')->default('Asia/Jayapura')->after('locale');
            $table->timestamp('last_login_at')->nullable()->index()->after('remember_token');
            $table->string('last_login_ip', 45)->nullable()->after('last_login_at');
            $table->timestamp('password_changed_at')->nullable()->after('last_login_ip');
            $table->timestamp('invited_at')->nullable()->after('password_changed_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'status',
                'locale',
                'timezone',
                'last_login_at',
                'last_login_ip',
                'password_changed_at',
                'invited_at',
            ]);
        });
    }
};
