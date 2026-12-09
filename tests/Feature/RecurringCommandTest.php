<?php

namespace Tests\Feature;

use App\Models\RecurringRule;
use App\Models\User;
use App\Notifications\UpcomingSubscription;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class RecurringCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_due_rules_create_transactions_and_advance(): void
    {
        $this->travelTo('2026-03-15 08:00');
        $user = User::factory()->create();
        $rule = RecurringRule::factory()->for($user)->create([
            'type' => 'income', 'source' => 'salary', 'amount' => 12000,
            'description' => 'Salary', 'next_run_at' => '2026-03-01', 'is_subscription' => false,
        ]);

        $this->artisan('budgy:run-recurring')->assertSuccessful();

        $tx = $user->transactions()->sole();
        $this->assertSame('2026-03-01', $tx->date->toDateString());
        $this->assertSame('salary', $tx->source->value);
        $this->assertEquals($rule->id, $tx->recurring_rule_id);
        $this->assertEquals(12000, (float) $user->defaultCard()->balance);
        $this->assertSame('2026-04-01', $rule->fresh()->next_run_at->toDateString());

        $this->artisan('budgy:run-recurring');
        $this->assertSame(1, $user->transactions()->count(), 'running again is idempotent');
    }

    public function test_missed_weekly_runs_are_caught_up(): void
    {
        $this->travelTo('2026-03-22');
        $user = User::factory()->create();
        RecurringRule::factory()->for($user)->create(['frequency' => 'weekly', 'next_run_at' => '2026-03-01', 'amount' => 50]);

        $this->artisan('budgy:run-recurring');

        $this->assertSame(['2026-03-01', '2026-03-08', '2026-03-15', '2026-03-22'],
            $user->transactions()->orderBy('date')->pluck('date')->map->toDateString()->all());
    }

    public function test_inactive_and_future_rules_are_ignored(): void
    {
        $user = User::factory()->create();
        RecurringRule::factory()->for($user)->create(['is_active' => false, 'next_run_at' => now()->subDay()]);
        RecurringRule::factory()->for($user)->create(['next_run_at' => now()->addDays(10)]);

        $this->artisan('budgy:run-recurring');

        $this->assertSame(0, $user->transactions()->count());
    }

    public function test_upcoming_subscriptions_get_one_reminder(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        RecurringRule::factory()->for($user)->create(['next_run_at' => now()->addDays(3), 'is_subscription' => true]);
        RecurringRule::factory()->for($user)->create(['next_run_at' => now()->addDays(8), 'is_subscription' => true]);

        $this->artisan('budgy:run-recurring');
        $this->artisan('budgy:run-recurring');

        Notification::assertSentToTimes($user, UpcomingSubscription::class, 1);
    }

    public function test_command_is_scheduled(): void
    {
        $events = collect(app(Schedule::class)->events())->map->command;

        $this->assertTrue($events->contains(fn ($c) => str_contains($c, 'budgy:run-recurring')));
    }
}
