<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => ucfirst(fake()->unique()->word()),
            'type' => 'expense',
            'icon' => 'tag',
            'color' => fake()->hexColor(),
            'monthly_limit' => null,
        ];
    }

    public function income(): static
    {
        return $this->state(['type' => 'income']);
    }

    public function withLimit(float $limit): static
    {
        return $this->state(['monthly_limit' => $limit]);
    }
}
