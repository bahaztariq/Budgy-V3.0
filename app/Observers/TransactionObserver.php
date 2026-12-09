<?php

namespace App\Observers;

use App\Enums\TransactionType;
use App\Models\Card;
use App\Models\Transaction;
use App\Services\BudgetMonitor;
use Illuminate\Support\Facades\Storage;

/**
 * Keeps each card's balance in sync with its transactions and triggers
 * budget alerts when expenses push a category past its thresholds.
 */
class TransactionObserver
{
    public function __construct(private BudgetMonitor $budgets) {}

    public function created(Transaction $transaction): void
    {
        $this->adjustCard($transaction->card_id, $transaction->signedAmount());

        if ($transaction->type === TransactionType::Expense) {
            $this->budgets->check($transaction, (float) $transaction->amount);
        }
    }

    public function updated(Transaction $transaction): void
    {
        if (! $transaction->wasChanged(['card_id', 'type', 'amount', 'category_id', 'date'])) {
            return;
        }

        $originalType = TransactionType::from($this->rawOriginal($transaction, 'type'));
        $originalAmount = (float) $transaction->getOriginal('amount');
        $this->adjustCard($transaction->getOriginal('card_id'), -$originalType->sign() * $originalAmount);
        $this->adjustCard($transaction->card_id, $transaction->signedAmount());

        if ($transaction->type === TransactionType::Expense) {
            $sameBucket = $originalType === TransactionType::Expense
                && (int) $transaction->getOriginal('category_id') === (int) $transaction->category_id
                && $transaction->getOriginal('date')?->isSameMonth($transaction->date);
            $added = $sameBucket ? (float) $transaction->amount - $originalAmount : (float) $transaction->amount;
            if ($added > 0) {
                $this->budgets->check($transaction, $added);
            }
        }
    }

    public function deleted(Transaction $transaction): void
    {
        $this->adjustCard($transaction->card_id, -$transaction->signedAmount());

        if ($transaction->receipt_path) {
            Storage::disk('public')->delete($transaction->receipt_path);
        }
    }

    private function adjustCard(?int $cardId, float $delta): void
    {
        if ($cardId && $delta != 0.0) {
            Card::whereKey($cardId)->increment('balance', $delta);
        }
    }

    private function rawOriginal(Transaction $transaction, string $key): string
    {
        $value = $transaction->getRawOriginal($key);

        return $value instanceof \BackedEnum ? $value->value : (string) $value;
    }
}
