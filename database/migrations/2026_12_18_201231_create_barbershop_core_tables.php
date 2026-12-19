<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();$table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name', 150);$table->string('phone', 20)->index();
            $table->string('email', 150)->nullable()->index();$table->text('notes')->nullable();
            $table->timestamps();$table->softDeletes();
        });

        Schema::create('barbers', function (Blueprint $table) {
            $table->id();$table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->text('bio')->nullable();$table->string('photo_path')->nullable();
            $table->string('specialties')->nullable();$table->unsignedTinyInteger('experience_years')->default(0);
            $table->string('instagram_url')->nullable();$table->boolean('is_active')->default(true);
            $table->timestamps();$table->softDeletes();
        });

        Schema::create('service_categories', function (Blueprint $table) {$table->id();
            $table->string('name', 100);$table->string('slug', 120)->unique();
            $table->unsignedSmallInteger('sort_order')->default(0);$table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();$table->foreignId('category_id')->constrained('service_categories');
            $table->string('name', 120);$table->text('description')->nullable();
            $table->string('image_path')->nullable();$table->decimal('price', 10, 2);
            $table->unsignedSmallInteger('duration_minutes');$table->boolean('is_active')->default(true);
            $table->timestamps();$table->softDeletes();
        });

        Schema::create('barber_service', function (Blueprint $table) {$table->foreignId('barber_id')->constrained('barbers')->cascadeOnDelete();
            $table->foreignId('service_id')->constrained('services')->cascadeOnDelete();$table->primary(['barber_id', 'service_id']);
        });

        Schema::create('business_hours', function (Blueprint $table) {
            $table->id();$table->unsignedTinyInteger('day_of_week')->unique();
            $table->time('open_time')->nullable();$table->time('close_time')->nullable();
            $table->boolean('is_open')->default(true);$table->timestamps();
        });

        Schema::create('holidays', function (Blueprint $table) {$table->id();
            $table->date('date')->unique();$table->string('name', 150);
            $table->boolean('is_closed')->default(true);$table->timestamps();
        });

        Schema::create('business_settings', function (Blueprint $table) {$table->id();
            $table->string('key', 100)->unique();$table->text('value')->nullable();
            $table->string('group', 50)->default('general')->index();$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_settings');
        Schema::dropIfExists('holidays');
        Schema::dropIfExists('business_hours');
        Schema::dropIfExists('barber_service');
        Schema::dropIfExists('services');
        Schema::dropIfExists('service_categories');
        Schema::dropIfExists('barbers');
        Schema::dropIfExists('clients');
    }
};