<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recurring_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('card_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 10); // income|expense
            $table->decimal('amount', 12, 2);
            $table->string('description');
            $table->string('source', 20)->nullable();
            $table->string('frequency', 10)->default('monthly'); // monthly|weekly
            $table->date('next_run_at');
            $table->boolean('is_subscription')->default(false);
            $table->boolean('is_active')->default(true);
            $table->date('reminded_for')->nullable();
            $table->timestamps();

            $table->index(['is_active', 'next_run_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recurring_rules');
    }
};
