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
        Schema::table('sso_applications', function (Blueprint $table) {
            $table->foreignUuid('oauth_client_id')
                ->nullable()
                ->unique()
                ->after('client_id')
                ->constrained('oauth_clients')
                ->nullOnDelete();
            $table->string('client_type')->default('public')->index()->after('oauth_client_id');
            $table->boolean('device_flow_enabled')->default(false)->after('client_type');
            $table->json('allowed_scopes')->nullable()->after('device_flow_enabled');
            $table->text('description')->nullable()->after('name');
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sso_applications', function (Blueprint $table) {
            $table->dropForeign(['oauth_client_id']);
            $table->dropUnique(['oauth_client_id']);
            $table->dropColumn([
                'oauth_client_id',
                'client_type',
                'device_flow_enabled',
                'allowed_scopes',
                'description',
                'deleted_at',
            ]);
        });
    }
};
