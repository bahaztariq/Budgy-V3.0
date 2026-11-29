<?php

namespace App\Http\Controllers;

use App\Enums\TransactionType;
use App\Enums\TransferStatus;
use App\Enums\TransferType;
use App\Models\GoalContribution;
use App\Models\Transaction;
use App\Services\BalanceService;
use App\Services\InsightsService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    public function __invoke(Request $request, BalanceService $balances, InsightsService $insights): Response
    {
        $user = $request->user();
        $now = now();
        $lastMonth = $now->copy()->subMonthNoOverflow();

        $spendingMonth = $this->parseMonth($request->query('month')) ?? $now->copy()->startOfMonth();

        $current = $balances->monthlyTotals($user, $now);
        $previous = $balances->monthlyTotals($user, $lastMonth);

        return Inertia::render('overview', [
            'balance' => [
                'amount' => $balances->balance($user),
                'net_this_month' => $current['net'],
            ],
            'savings' => fn () => $this->savings($request, $balances),
            'spending' => fn () => $this->spending($request, $insights, $balances, $spendingMonth),
            'earning' => [
                'total' => $current['income'],
                'change' => $balances->percentChange($current['income'], $previous['income']),
                'target' => $user->monthly_income_target ? (float) $user->monthly_income_target : null,
                'sources' => $insights->incomeBySource($user, $now),
            ],
            'forecast' => $insights->forecast($user),
            'transactions' => Transaction::query()
                ->where('user_id', $user->id)
                ->with('category:id,name,icon,color')
                ->latest('date')->latest('id')
                ->limit(6)
                ->get(),
            'pendingRequests' => $user->receivedTransfers()
                ->where('type', TransferType::Request)
                ->where('status', TransferStatus::Pending)
                ->with('fromUser:id,name,avatar')
                ->latest()
                ->get(),
        ]);
    }

    private function savings(Request $request, BalanceService $balances): array
    {
        $user = $request->user();
        $goals = $user->goals()->get();
        $totalSaved = (float) $goals->sum('saved_amount');

        $thisMonth = (float) GoalContribution::query()
            ->whereIn('goal_id', $goals->pluck('id'))
            ->whereBetween('date', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()])
            ->sum('amount');

        $limited = $user->categories()->where('type', 'expense')->whereNotNull('monthly_limit')->get();
        $spentInLimited = (float) Transaction::query()
            ->where('user_id', $user->id)
            ->whereIn('category_id', $limited->pluck('id'))
            ->ofType(TransactionType::Expense)
            ->inMonth(now())
            ->sum('amount');

        return [
            'total_saved' => round($totalSaved, 2),
            'this_month' => round($thisMonth, 2),
            'change' => $balances->percentChange($totalSaved, $totalSaved - $thisMonth),
            'active_goals' => $goals->filter(fn ($g) => (float) $g->saved_amount < (float) $g->target_amount)->count(),
            'budget_total' => round((float) $limited->sum('monthly_limit'), 2),
            'budget_left' => round((float) $limited->sum('monthly_limit') - $spentInLimited, 2),
        ];
    }

    private function spending(Request $request, InsightsService $insights, BalanceService $balances, Carbon $month): array
    {
        $user = $request->user();
        $categories = $insights->spendingByCategory($user, $month);
        $total = round(array_sum(array_column($categories, 'total')), 2);
        $previous = $balances->monthlyTotals($user, $month->copy()->subMonthNoOverflow())['expense'];

        $months = collect(range(0, 5))
            ->map(fn ($i) => now()->startOfMonth()->subMonthsNoOverflow($i))
            ->map(fn ($m) => ['value' => $m->format('Y-m'), 'label' => $m->format('F Y')])
            ->all();

        return [
            'month' => $month->format('Y-m'),
            'months' => $months,
            'total' => $total,
            'change' => $balances->percentChange($total, $previous),
            'categories' => $categories,
            'insight' => $insights->topCategoryChange($user, $month),
        ];
    }

    private function parseMonth(?string $value): ?Carbon
    {
        if (! $value || ! preg_match('/^\d{4}-\d{2}$/', $value)) {
            return null;
        }

        return Carbon::createFromFormat('Y-m-d', $value.'-01')->startOfDay();
    }
}
