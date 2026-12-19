<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('barber_schedules', function (Blueprint $table) {$table->id();
            $table->foreignId('barber_id')->constrained('barbers')->cascadeOnDelete();$table->unsignedTinyInteger('day_of_week');
            $table->time('start_time')->nullable();$table->time('end_time')->nullable();
            $table->time('break_start')->nullable();$table->time('break_end')->nullable();
            $table->boolean('is_working')->default(true);$table->timestamps();

            $table->unique(['barber_id', 'day_of_week']);
        });

        Schema::create('barber_blocked_times', function (Blueprint $table) {
            $table->id();$table->foreignId('barber_id')->constrained('barbers')->cascadeOnDelete();
            $table->dateTime('start_datetime');$table->dateTime('end_datetime');
            $table->string('reason')->nullable();$table->timestamps();

            $table->index(['barber_id', 'start_datetime', 'end_datetime'], 'idx_barber_blocked_range');
        });

        Schema::create('appointments', function (Blueprint $table) {$table->id();
            $table->string('code', 20)->unique();$table->foreignId('client_id')->constrained('clients');
            $table->foreignId('barber_id')->constrained('barbers');$table->date('appointment_date')->index();
            $table->time('start_time');$table->time('end_time');
            $table->decimal('total_price', 10, 2);$table->enum('status', ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'])
                ->default('pending')
                ->index();
            $table->text('cancellation_reason')->nullable();$table->text('notes')->nullable();
            $table->timestamps();$table->softDeletes();

            $table->index(['barber_id', 'appointment_date', 'start_time'], 'idx_barber_date_time');
        });

        Schema::create('appointment_services', function (Blueprint $table) {
            $table->id();$table->foreignId('appointment_id')->constrained('appointments')->cascadeOnDelete();
            $table->foreignId('service_id')->constrained('services');$table->decimal('price_snapshot', 10, 2);
            $table->unsignedSmallInteger('duration_snapshot');$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_services');
        Schema::dropIfExists('appointments');
        Schema::dropIfExists('barber_blocked_times');
        Schema::dropIfExists('barber_schedules');
    }
};