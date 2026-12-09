<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use App\Notifications\BudgetThresholdReached;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class BudgetAlertTest extends TestCase
{
    use RefreshDatabase;

    private function spend(User $user, Category $category, float $amount): void
    {
        $this->actingAs($user)->post('/transactions', [
            'type' => 'expense', 'amount' => $amount, 'description' => 'Groceries',
            'date' => now()->toDateString(), 'category_id' => $category->id,
        ])->assertSessionHasNoErrors();
    }

    public function test_alert_fires_once_when_crossing_80_percent(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->withLimit(1000)->create();

        $this->spend($user, $category, 500);
        Notification::assertNothingSent();

        $this->spend($user, $category, 350); // 85%
        Notification::assertSentTo($user, BudgetThresholdReached::class, function ($n, $channels) {
            return $n->threshold === 80 && in_array('mail', $channels) && in_array('database', $channels);
        });

        $this->spend($user, $category, 50); // 90%, still under 100
        Notification::assertSentToTimes($user, BudgetThresholdReached::class, 1);
    }

    public function test_alert_fires_at_100_percent(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->withLimit(1000)->create();

        $this->spend($user, $category, 850);
        $this->spend($user, $category, 200);

        Notification::assertSentTo($user, BudgetThresholdReached::class, fn ($n) => $n->threshold === 100);
        Notification::assertSentToTimes($user, BudgetThresholdReached::class, 2);
    }

    public function test_jumping_straight_past_the_limit_sends_only_the_100_percent_alert(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->withLimit(300)->create();

        $this->spend($user, $category, 400);

        Notification::assertSentToTimes($user, BudgetThresholdReached::class, 1);
        Notification::assertSentTo($user, BudgetThresholdReached::class, fn ($n) => $n->threshold === 100);
    }

    public function test_alert_is_stored_in_the_database(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->withLimit(100)->create(['name' => 'Coffee']);

        $this->spend($user, $category, 90);

        $this->assertSame('Coffee budget at 80%', $user->notifications()->first()->data['title']);
    }

    public function test_categories_without_limits_never_alert(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create();

        $this->spend($user, $category, 99999);

        Notification::assertNothingSent();
    }
}
