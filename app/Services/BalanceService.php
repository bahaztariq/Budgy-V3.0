<?php

namespace App\Services;

use App\Enums\TransactionType;
use App\Models\Transaction;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class BalanceService
{
    /** Net balance across all of the user's transactions. */
    public function balance(User $user): float
    {
        $row = Transaction::query()
            ->where('user_id', $user->id)
            ->selectRaw("COALESCE(SUM(CASE WHEN type IN ('income','transfer_in') THEN amount ELSE -amount END), 0) AS total")
            ->first();

        return round((float) $row->total, 2);
    }

    /**
     * @return array{income: float, expense: float, transfer_in: float, transfer_out: float, net: float}
     */
    public function monthlyTotals(User $user, CarbonInterface $month): array
    {
        $sums = Transaction::query()
            ->where('user_id', $user->id)
            ->inMonth($month)
            ->select('type', DB::raw('SUM(amount) AS total'))
            ->groupBy('type')
            ->pluck('total', 'type');

        $get = fn (TransactionType $t) => round((float) ($sums[$t->value] ?? 0), 2);
        $totals = [
            'income' => $get(TransactionType::Income),
            'expense' => $get(TransactionType::Expense),
            'transfer_in' => $get(TransactionType::TransferIn),
            'transfer_out' => $get(TransactionType::TransferOut),
        ];
        $totals['net'] = round($totals['income'] + $totals['transfer_in'] - $totals['expense'] - $totals['transfer_out'], 2);

        return $totals;
    }

    /** Percent change from $previous to $current; null when there is no baseline. */
    public function percentChange(float $current, float $previous): ?float
    {
        if ($previous == 0.0) {
            return null;
        }

        return round(($current - $previous) / abs($previous) * 100, 1);
    }

    /**
     * Income vs expense for the last $months months (oldest first).
     *
     * @return list<array{month: string, label: string, income: float, expense: float}>
     */
    public function trend(User $user, int $months = 6, ?CarbonInterface $until = null): array
    {
        $until = ($until ?? now())->copy()->startOfMonth();
        $result = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $month = $until->copy()->subMonthsNoOverflow($i);
            $totals = $this->monthlyTotals($user, $month);
            $result[] = [
                'month' => $month->format('Y-m'),
                'label' => $month->format('M'),
                'income' => $totals['income'],
                'expense' => $totals['expense'],
            ];
        }

        return $result;
    }
}
