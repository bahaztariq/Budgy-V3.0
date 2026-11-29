<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Services\BalanceService;
use App\Services\CurrencyService;
use App\Services\InsightsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class InsightsTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Category $rent;

    private Category $food;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-11-15 12:00');
        $this->user = User::factory()->create();
        $this->rent = Category::factory()->for($this->user)->create(['name' => 'Rent']);
        $this->food = Category::factory()->for($this->user)->create(['name' => 'Food']);
    }

    private function expense(Category $c, float $amount, string $date): void
    {
        Transaction::factory()->for($this->user)->create(['category_id' => $c->id, 'amount' => $amount, 'date' => $date]);
    }

    public function test_spending_by_category_sums_and_sorts_expenses_for_the_month(): void
    {
        $this->expense($this->rent, 4500, '2026-11-02');
        $this->expense($this->food, 300, '2026-11-03');
        $this->expense($this->food, 200, '2026-11-09');
        $this->expense($this->food, 999, '2026-10-30'); // other month
        Transaction::factory()->for($this->user)->income()->create(['amount' => 9000, 'date' => '2026-11-01']);

        $result = app(InsightsService::class)->spendingByCategory($this->user, Carbon::parse('2026-11-01'));

        $this->assertSame(['Rent', 'Food'], array_column($result, 'name'));
        $this->assertSame([4500.0, 500.0], array_column($result, 'total'));
        $this->assertSame(90.0, $result[0]['share']);
    }

    public function test_top_category_change_message(): void
    {
        $this->expense($this->rent, 4000, '2026-10-02');
        $this->expense($this->rent, 4336, '2026-11-02');

        $insight = app(InsightsService::class)->topCategoryChange($this->user, Carbon::parse('2026-11-01'));

        $this->assertSame(8.4, $insight['change']);
        $this->assertSame('up', $insight['direction']);
        $this->assertSame('Rent spending is up 8.4%', $insight['message']);
    }

    public function test_top_category_without_history_is_flagged_new(): void
    {
        $this->expense($this->food, 100, '2026-11-02');

        $insight = app(InsightsService::class)->topCategoryChange($this->user, Carbon::parse('2026-11-01'));

        $this->assertSame('new', $insight['direction']);
        $this->assertNull($insight['change']);
    }

    public function test_forecast_projects_month_end_from_daily_run_rate(): void
    {
        Transaction::factory()->for($this->user)->income()->create(['amount' => 10000, 'date' => '2026-11-01']);
        $this->expense($this->food, 1500, '2026-11-10'); // 1500 over 15 days = 100/day

        $forecast = app(InsightsService::class)->forecast($this->user);

        $this->assertSame(100.0, $forecast['daily_rate']);
        $this->assertSame(3000.0, $forecast['projected_expense']); // 30-day month
        $this->assertSame(7000.0, $forecast['projected_balance']); // 8500 now − 1500 still to spend
    }

    public function test_balance_totals_and_percent_change(): void
    {
        $balances = app(BalanceService::class);
        Transaction::factory()->for($this->user)->income()->create(['amount' => 2000, 'date' => '2026-10-01']);
        Transaction::factory()->for($this->user)->income()->create(['amount' => 2500, 'date' => '2026-11-01']);
        $this->expense($this->food, 300, '2026-11-04');

        $this->assertEquals(4200, $balances->balance($this->user));
        $this->assertEquals(2500, $balances->monthlyTotals($this->user, now())['income']);
        $this->assertSame(25.0, $balances->percentChange(2500, 2000));
        $this->assertNull($balances->percentChange(10, 0));
    }

    public function test_card_balance_follows_transaction_edits_and_deletes(): void
    {
        $card = $this->user->defaultCard();
        $tx = Transaction::factory()->for($this->user)->create(['card_id' => $card->id, 'amount' => 100]);
        $this->assertEquals(-100, (float) $card->fresh()->balance);

        $tx->update(['amount' => 40]);
        $this->assertEquals(-40, (float) $card->fresh()->balance);

        $tx->update(['type' => 'income', 'source' => 'other']);
        $this->assertEquals(40, (float) $card->fresh()->balance);

        $tx->delete();
        $this->assertEquals(0, (float) $card->fresh()->balance);
    }

    public function test_currency_conversion(): void
    {
        $currency = app(CurrencyService::class);

        $this->assertSame(100.0, $currency->convert(1000, 'USD'));
        $this->assertSame(1000.0, $currency->convert(100, 'MAD', 'USD'));
        $this->assertSame(['MAD', 'USD', 'EUR'], $currency->codes());
    }
}
