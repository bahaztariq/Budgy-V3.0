<?php

namespace App\Services;

use App\Enums\TransactionType;
use App\Models\Transaction;
use App\Notifications\BudgetThresholdReached;

class BudgetMonitor
{
    /**
     * Notify the owner when this expense pushed its category across a
     * configured threshold (e.g. 80% / 100%) of the monthly limit.
     */
    public function check(Transaction $transaction, float $addedAmount): void
    {
        $category = $transaction->category;
        if (! $category || ! $category->monthly_limit || (float) $category->monthly_limit <= 0) {
            return;
        }

        $limit = (float) $category->monthly_limit;
        $spentAfter = (float) Transaction::query()
            ->where('user_id', $transaction->user_id)
            ->where('category_id', $category->id)
            ->ofType(TransactionType::Expense)
            ->inMonth($transaction->date)
            ->sum('amount');
        $spentBefore = $spentAfter - $addedAmount;

        $crossed = collect(config('budgy.budget_thresholds'))
            ->sortDesc()
            ->first(fn (int $pct) => $spentBefore < $limit * $pct / 100 && $spentAfter >= $limit * $pct / 100);

        if ($crossed !== null) {
            $transaction->user->notify(new BudgetThresholdReached($category, $crossed, $spentAfter));
        }
    }
}
