<?php

namespace App\Http\Controllers;

use App\Enums\TransactionType;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ToolsController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $spent = Transaction::query()
            ->where('user_id', $user->id)
            ->ofType(TransactionType::Expense)
            ->inMonth(now())
            ->select('category_id', DB::raw('SUM(amount) as total'))
            ->groupBy('category_id')
            ->pluck('total', 'category_id');

        $categories = $user->categories()
            ->withCount('transactions')
            ->orderBy('type')->orderBy('name')
            ->get()
            ->map(fn ($c) => [...$c->toArray(), 'spent' => round((float) ($spent[$c->id] ?? 0), 2)]);

        $rules = $user->recurringRules()
            ->with(['category:id,name,icon,color', 'card:id,name,last4'])
            ->orderByDesc('is_active')->orderBy('next_run_at')
            ->get();

        $horizon = now()->addDays(30)->toDateString();
        $upcoming = $rules
            ->filter(fn ($r) => $r->is_active && $r->type === TransactionType::Expense && $r->next_run_at->toDateString() <= $horizon)
            ->sortBy('next_run_at')
            ->values()
            ->map(fn ($r) => [
                'id' => $r->id,
                'description' => $r->description,
                'amount' => (float) $r->amount,
                'date' => $r->next_run_at->toDateString(),
                'days' => (int) now()->startOfDay()->diffInDays($r->next_run_at, false),
                'is_subscription' => $r->is_subscription,
                'category' => $r->category,
            ]);

        return Inertia::render('tools', [
            'categories' => $categories,
            'rules' => $rules,
            'upcoming' => $upcoming,
            'monthlySubscriptions' => round((float) $rules
                ->filter(fn ($r) => $r->is_active && $r->is_subscription)
                ->sum(fn ($r) => $r->frequency->value === 'weekly' ? $r->amount * 52 / 12 : $r->amount), 2),
            'cards' => $user->cards()->orderByDesc('is_default')->get(['id', 'name', 'last4', 'is_default']),
        ]);
    }
}
