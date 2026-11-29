<?php

namespace Database\Factories;

use App\Models\Card;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Card>
 */
class CardFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->randomElement(['Daily card', 'Savings', 'Travel card']),
            'brand' => fake()->randomElement(['visa', 'mastercard']),
            'last4' => (string) fake()->numberBetween(1000, 9999),
            'is_default' => false,
            'color' => '#1f4d1a',
        ];
    }
}
