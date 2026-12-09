<?php

namespace Tests\Feature;

use App\Models\Card;
use App\Models\Category;
use App\Models\Goal;
use App\Models\RecurringRule;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DataIsolationTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;

    private User $intruder;

    protected function setUp(): void
    {
        parent::setUp();
        $this->owner = User::factory()->create();
        $this->intruder = User::factory()->create();
    }

    public function test_wealth_only_lists_the_users_own_transactions(): void
    {
        Transaction::factory()->for($this->owner)->create(['description' => 'Owner coffee']);
        Transaction::factory()->for($this->intruder)->create(['description' => 'Intruder coffee']);

        $this->actingAs($this->owner)
            ->get('/wealth')
            ->assertInertia(fn (Assert $page) => $page
                ->component('wealth')
                ->has('transactions.data', 1)
                ->where('transactions.data.0.description', 'Owner coffee'));
    }

    public function test_users_cannot_modify_other_users_transactions(): void
    {
        $tx = Transaction::factory()->for($this->owner)->create();

        $this->actingAs($this->intruder)
            ->put("/transactions/{$tx->id}", ['type' => 'expense', 'amount' => 1, 'description' => 'x', 'date' => '2026-01-01'])
            ->assertForbidden();
        $this->actingAs($this->intruder)->delete("/transactions/{$tx->id}")->assertForbidden();

        $this->assertModelExists($tx);
    }

    public function test_users_cannot_touch_other_users_cards_goals_categories_or_rules(): void
    {
        $card = Card::factory()->for($this->owner)->create();
        $goal = Goal::factory()->for($this->owner)->create();
        $category = Category::factory()->for($this->owner)->create();
        $rule = RecurringRule::factory()->for($this->owner)->create();

        $this->actingAs($this->intruder);
        $this->delete("/cards/{$card->id}")->assertForbidden();
        $this->post("/cards/{$card->id}/default")->assertForbidden();
        $this->delete("/goals/{$goal->id}")->assertForbidden();
        $this->post("/goals/{$goal->id}/contribute", ['amount' => 10])->assertForbidden();
        $this->delete("/categories/{$category->id}")->assertForbidden();
        $this->delete("/recurring-rules/{$rule->id}")->assertForbidden();

        $this->assertModelExists($card);
        $this->assertModelExists($goal);
        $this->assertModelExists($category);
        $this->assertModelExists($rule);
        $this->assertEquals(0, (float) $goal->fresh()->saved_amount);
    }

    public function test_users_cannot_attach_someone_elses_category_or_card(): void
    {
        $category = Category::factory()->for($this->owner)->create();
        $card = Card::factory()->for($this->owner)->create();

        $this->actingAs($this->intruder)
            ->post('/transactions', [
                'type' => 'expense', 'amount' => 20, 'description' => 'Sneaky',
                'date' => now()->toDateString(), 'category_id' => $category->id, 'card_id' => $card->id,
            ])
            ->assertSessionHasErrors(['category_id', 'card_id']);

        $this->assertDatabaseMissing('transactions', ['description' => 'Sneaky']);
    }

    public function test_export_only_contains_own_transactions(): void
    {
        Transaction::factory()->for($this->owner)->create(['description' => 'Mine']);
        Transaction::factory()->for($this->intruder)->create(['description' => 'Theirs']);

        $csv = $this->actingAs($this->owner)->get('/transactions/export')->assertOk()->streamedContent();

        $this->assertStringContainsString('Mine', $csv);
        $this->assertStringNotContainsString('Theirs', $csv);
    }
}
