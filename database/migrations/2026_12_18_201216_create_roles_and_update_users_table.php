<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();$table->string('name', 50)->unique();
            $table->string('label', 100);$table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('role_id')->after('id')->constrained('roles');$table->string('phone', 20)->nullable()->after('email');
            $table->boolean('is_active')->default(true)->after('password');$table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);$table->dropColumn(['role_id', 'phone', 'is_active', 'deleted_at']);
        });

        Schema::dropIfExists('roles');
    }
};