<?php

namespace Database\Factories;

use App\Models\Goal;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Goal>
 */
class GoalFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->randomElement(['Emergency fund', 'New laptop', 'Vacation']),
            'target_amount' => 10000,
            'saved_amount' => 0,
            'deadline' => now()->addMonths(6)->toDateString(),
            'color' => '#b5ec6f',
        ];
    }
}
