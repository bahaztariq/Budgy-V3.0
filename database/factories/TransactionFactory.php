<?php

namespace Database\Factories;

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => 'expense',
            'amount' => fake()->randomFloat(2, 10, 500),
            'description' => fake()->sentence(3),
            'date' => now()->toDateString(),
        ];
    }

    public function income(string $source = 'salary'): static
    {
        return $this->state(['type' => 'income', 'source' => $source]);
    }
}
