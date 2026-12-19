<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')->nullable()->constrained('appointments')->nullOnDelete();
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->foreignId('barber_id')->nullable()->constrained('barbers')->nullOnDelete();
            $table->decimal('amount', 10, 2);
            $table->enum('payment_method', ['cash', 'pix', 'credit_card', 'debit_card']);
            $table->enum('status', ['paid', 'refunded'])->default('paid')->index();
            $table->timestamp('paid_at')->useCurrent()->index();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->string('description', 200);
            $table->string('category', 100)->index();
            $table->decimal('amount', 10, 2);
            $table->date('expense_date')->index();
            $table->enum('payment_method', ['cash', 'pix', 'credit_card', 'debit_card']);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')->nullable()->constrained('appointments')->nullOnDelete();
            $table->enum('channel', ['database', 'whatsapp', 'email'])->default('database');
            $table->string('event_type', 60)->index();
            $table->string('recipient', 150);
            $table->json('payload')->nullable();
            $table->enum('status', ['pending', 'sent', 'failed', 'skipped'])->default('pending')->index();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('payments');
    }
};