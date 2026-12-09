<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('brand', 20)->default('visa'); // visa|mastercard|cash|other
            $table->string('last4', 4)->nullable();
            $table->decimal('balance', 12, 2)->default(0);
            $table->boolean('is_default')->default(false);
            $table->string('color', 9)->default('#1f4d1a');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cards');
    }
};
