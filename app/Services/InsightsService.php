<?php

namespace App\Services;

use App\Enums\IncomeSource;
use App\Enums\TransactionType;
use App\Models\Transaction;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class InsightsService
{
    public function __construct(private BalanceService $balances) {}

    /**
     * Expense totals per category for a month, largest first.
     *
     * @return list<array{category_id: int|null, name: string, color: string, icon: string, total: float, share: float}>
     */
    public function spendingByCategory(User $user, CarbonInterface $month): array
    {
        $rows = Transaction::query()
            ->where('transactions.user_id', $user->id)
            ->ofType(TransactionType::Expense)
            ->inMonth($month)
            ->leftJoin('categories', 'categories.id', '=', 'transactions.category_id')
            ->groupBy('transactions.category_id', 'categories.name', 'categories.color', 'categories.icon')
            ->select(
                'transactions.category_id',
                'categories.name',
                'categories.color',
                'categories.icon',
                DB::raw('SUM(transactions.amount) AS total'),
            )
            ->get();

        $sum = (float) $rows->sum('total');

        return $rows
            ->map(fn ($r) => [
                'category_id' => $r->category_id,
                'name' => $r->name ?? 'Uncategorized',
                'color' => $r->color ?? '#9ca3af',
                'icon' => $r->icon ?? 'tag',
                'total' => round((float) $r->total, 2),
                'share' => $sum > 0 ? round((float) $r->total / $sum * 100, 1) : 0.0,
            ])
            ->sortByDesc('total')
            ->values()
            ->all();
    }

    /**
     * How the month's top spending category moved compared to last month.
     *
     * @return array{category: string, current: float, previous: float, change: float|null, direction: string, message: string}|null
     */
    public function topCategoryChange(User $user, CarbonInterface $month): ?array
    {
        $current = $this->spendingByCategory($user, $month);
        if ($current === []) {
            return null;
        }

        $top = $current[0];
        $previous = collect($this->spendingByCategory($user, $month->copy()->subMonthNoOverflow()))
            ->firstWhere('category_id', $top['category_id']);
        $previousTotal = (float) ($previous['total'] ?? 0);
        $change = $this->balances->percentChange($top['total'], $previousTotal);

        $direction = $change === null ? 'new' : ($change > 0 ? 'up' : ($change < 0 ? 'down' : 'flat'));
        $message = match ($direction) {
            'new' => "{$top['name']} is your top spending category this month",
            'flat' => "{$top['name']} spending is unchanged from last month",
            default => sprintf('%s spending is %s %s%%', $top['name'], $direction, number_format(abs($change), 1)),
        };

        return [
            'category' => $top['name'],
            'current' => $top['total'],
            'previous' => $previousTotal,
            'change' => $change,
            'direction' => $direction,
            'message' => $message,
        ];
    }

    /**
     * Income per source for a month.
     *
     * @return list<array{source: string, label: string, total: float, share: float}>
     */
    public function incomeBySource(User $user, CarbonInterface $month): array
    {
        $sums = Transaction::query()
            ->where('user_id', $user->id)
            ->ofType(TransactionType::Income)
            ->inMonth($month)
            ->select('source', DB::raw('SUM(amount) AS total'))
            ->groupBy('source')
            ->pluck('total', 'source');

        $all = (float) $sums->sum();

        return collect(IncomeSource::cases())
            ->map(fn (IncomeSource $s) => [
                'source' => $s->value,
                'label' => $s->label(),
                'total' => round((float) ($sums[$s->value] ?? 0), 2),
                'share' => $all > 0 ? round((float) ($sums[$s->value] ?? 0) / $all * 100, 1) : 0.0,
            ])
            ->all();
    }

    /**
     * Month-end projection of expenses from the daily run-rate so far.
     *
     * @return array{spent_so_far: float, daily_rate: float, projected_expense: float, projected_balance: float, days_elapsed: int, days_in_month: int}
     */
    public function forecast(User $user, ?CarbonInterface $today = null): array
    {
        $today = ($today ?? now())->copy()->startOfDay();
        $totals = $this->balances->monthlyTotals($user, $today);
        $daysInMonth = $today->daysInMonth;
        $daysElapsed = $today->day;

        $spent = (float) Transaction::query()
            ->where('user_id', $user->id)
            ->ofType(TransactionType::Expense)
            ->whereBetween('date', [$today->copy()->startOfMonth()->toDateString(), $today->toDateString()])
            ->sum('amount');

        $dailyRate = $daysElapsed > 0 ? $spent / $daysElapsed : 0.0;
        $projectedExpense = round($dailyRate * $daysInMonth, 2);
        $remainingSpend = max(0, $projectedExpense - $totals['expense']);

        return [
            'spent_so_far' => round($spent, 2),
            'daily_rate' => round($dailyRate, 2),
            'projected_expense' => $projectedExpense,
            'projected_balance' => round($this->balances->balance($user) - $remainingSpend, 2),
            'days_elapsed' => $daysElapsed,
            'days_in_month' => $daysInMonth,
        ];
    }
}
