<?php

namespace Database\Factories;

use App\Models\RecurringRule;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RecurringRule>
 */
class RecurringRuleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => 'expense',
            'amount' => 99,
            'description' => 'Streaming subscription',
            'frequency' => 'monthly',
            'next_run_at' => now()->toDateString(),
            'is_subscription' => true,
            'is_active' => true,
        ];
    }
}
