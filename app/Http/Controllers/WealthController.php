<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Services\BalanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WealthController extends Controller
{
    public const FILTERS = ['type', 'category_id', 'card_id', 'from', 'to', 'search'];

    public function __invoke(Request $request, BalanceService $balances): Response
    {
        $user = $request->user();
        $filters = array_filter($request->only(self::FILTERS), fn ($v) => $v !== null && $v !== '');

        $query = Transaction::query()
            ->where('user_id', $user->id)
            ->filter($filters);

        return Inertia::render('wealth', [
            'filters' => (object) $filters,
            'transactions' => (clone $query)
                ->with(['category:id,name,icon,color', 'card:id,name,last4,brand'])
                ->latest('date')->latest('id')
                ->paginate(15)
                ->withQueryString(),
            'summary' => [
                'count' => (clone $query)->count(),
                'inflow' => round((float) (clone $query)->whereIn('type', ['income', 'transfer_in'])->sum('amount'), 2),
                'outflow' => round((float) (clone $query)->whereIn('type', ['expense', 'transfer_out'])->sum('amount'), 2),
            ],
            'trend' => $balances->trend($user, 6),
            'goals' => $user->goals()->orderBy('deadline')->get(),
            'categories' => $user->categories()->orderBy('name')->get(['id', 'name', 'type', 'icon', 'color']),
            'cards' => $user->cards()->orderByDesc('is_default')->get(['id', 'name', 'last4', 'brand', 'is_default']),
        ]);
    }
}
