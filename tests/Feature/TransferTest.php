<?php

namespace Tests\Feature;

use App\Models\Transfer;
use App\Models\User;
use App\Notifications\MoneyRequestReceived;
use App\Services\BalanceService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class TransferTest extends TestCase
{
    use RefreshDatabase;

    private function fund(User $user, float $amount): void
    {
        $user->transactions()->create([
            'card_id' => $user->defaultCard()->id, 'type' => 'income', 'source' => 'salary',
            'amount' => $amount, 'description' => 'Salary', 'date' => now()->toDateString(),
        ]);
    }

    private function balance(User $user): float
    {
        return app(BalanceService::class)->balance($user);
    }

    public function test_sending_money_moves_it_between_both_users_immediately(): void
    {
        [$alice, $bob] = User::factory()->count(2)->create();
        $this->fund($alice, 1000);

        $this->actingAs($alice)
            ->post('/transfers', ['type' => 'send', 'recipient' => $bob->email, 'amount' => 300])
            ->assertSessionHasNoErrors();

        $this->assertEquals(700, $this->balance($alice));
        $this->assertEquals(300, $this->balance($bob));
        $this->assertEquals(700, (float) $alice->defaultCard()->balance);
        $this->assertEquals(300, (float) $bob->defaultCard()->balance);
        $this->assertDatabaseHas('transfers', ['from_user_id' => $alice->id, 'status' => 'completed']);
    }

    public function test_accepting_a_request_updates_both_balances(): void
    {
        Notification::fake();
        [$requester, $payer] = User::factory()->count(2)->create();
        $this->fund($payer, 500);

        $this->actingAs($requester)
            ->post('/transfers', ['type' => 'request', 'recipient' => $payer->account_number, 'amount' => 120, 'note' => 'Lunch'])
            ->assertSessionHasNoErrors();
        $transfer = Transfer::firstOrFail();
        Notification::assertSentTo($payer, MoneyRequestReceived::class);
        $this->assertEquals(500, $this->balance($payer), 'nothing moves while pending');

        $this->actingAs($payer)->post("/transfers/{$transfer->id}/accept")->assertSessionHasNoErrors();

        $this->assertSame('accepted', $transfer->fresh()->status->value);
        $this->assertEquals(380, $this->balance($payer));
        $this->assertEquals(120, $this->balance($requester));
        $this->assertDatabaseHas('transactions', ['user_id' => $payer->id, 'type' => 'transfer_out', 'transfer_id' => $transfer->id]);
        $this->assertDatabaseHas('transactions', ['user_id' => $requester->id, 'type' => 'transfer_in', 'transfer_id' => $transfer->id]);
    }

    public function test_declining_a_request_leaves_balances_untouched(): void
    {
        [$requester, $payer] = User::factory()->count(2)->create();
        $this->fund($payer, 500);
        $transfer = Transfer::factory()->create(['from_user_id' => $requester->id, 'to_user_id' => $payer->id, 'amount' => 200]);

        $this->actingAs($payer)->post("/transfers/{$transfer->id}/decline")->assertSessionHasNoErrors();

        $this->assertSame('declined', $transfer->fresh()->status->value);
        $this->assertEquals(500, $this->balance($payer));
        $this->assertEquals(0, $this->balance($requester));
    }

    public function test_only_the_payer_can_respond_and_only_once(): void
    {
        [$requester, $payer, $stranger] = User::factory()->count(3)->create();
        $this->fund($payer, 500);
        $transfer = Transfer::factory()->create(['from_user_id' => $requester->id, 'to_user_id' => $payer->id, 'amount' => 50]);

        $this->actingAs($requester)->post("/transfers/{$transfer->id}/accept")->assertForbidden();
        $this->actingAs($stranger)->post("/transfers/{$transfer->id}/accept")->assertForbidden();

        $this->actingAs($payer)->post("/transfers/{$transfer->id}/accept");
        $this->actingAs($payer)->post("/transfers/{$transfer->id}/accept")->assertForbidden();
        $this->assertEquals(450, $this->balance($payer));
    }

    public function test_transfers_require_sufficient_funds_and_a_real_recipient(): void
    {
        [$alice, $bob] = User::factory()->count(2)->create();
        $this->fund($alice, 100);

        $this->actingAs($alice)
            ->post('/transfers', ['type' => 'send', 'recipient' => $bob->email, 'amount' => 500])
            ->assertSessionHasErrors('amount');
        $this->actingAs($alice)
            ->post('/transfers', ['type' => 'send', 'recipient' => 'nobody@nowhere.test', 'amount' => 5])
            ->assertSessionHasErrors('recipient');
        $this->actingAs($alice)
            ->post('/transfers', ['type' => 'send', 'recipient' => $alice->email, 'amount' => 5])
            ->assertSessionHasErrors('recipient');

        $this->assertEquals(100, $this->balance($alice));
    }

    public function test_transfer_transactions_cannot_be_edited_or_deleted(): void
    {
        [$alice, $bob] = User::factory()->count(2)->create();
        $this->fund($alice, 100);
        $this->actingAs($alice)->post('/transfers', ['type' => 'send', 'recipient' => $bob->email, 'amount' => 40]);
        $tx = $alice->transactions()->where('type', 'transfer_out')->firstOrFail();

        $this->actingAs($alice)->delete("/transactions/{$tx->id}")->assertForbidden();
    }
}
