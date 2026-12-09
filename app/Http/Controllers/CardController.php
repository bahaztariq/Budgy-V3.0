<?php

namespace App\Http\Controllers;

use App\Enums\TransactionType;
use App\Http\Requests\CardRequest;
use App\Models\Card;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $monthStart = now()->startOfMonth()->toDateString();

        $cards = $user->cards()
            ->orderByDesc('is_default')->orderBy('id')
            ->get()
            ->map(function (Card $card) use ($monthStart) {
                $monthly = $card->transactions()
                    ->whereDate('date', '>=', $monthStart)
                    ->select('type', DB::raw('SUM(amount) as total'))
                    ->groupBy('type')
                    ->pluck('total', 'type');

                return [
                    ...$card->toArray(),
                    'month_in' => round((float) ($monthly['income'] ?? 0) + (float) ($monthly['transfer_in'] ?? 0), 2),
                    'month_out' => round((float) ($monthly['expense'] ?? 0) + (float) ($monthly['transfer_out'] ?? 0), 2),
                    'transactions_count' => $card->transactions()->count(),
                    'recent' => $card->transactions()
                        ->with('category:id,name,icon,color')
                        ->latest('date')->latest('id')
                        ->limit(5)
                        ->get(),
                ];
            });

        return Inertia::render('cards', ['cards' => $cards]);
    }

    public function store(CardRequest $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->safe()->except(['opening_balance', 'is_default']);

        DB::transaction(function () use ($user, $data, $request) {
            $card = $user->cards()->create($data);
            if ($request->boolean('is_default')) {
                $card->makeDefault();
            }
            if ($opening = (float) $request->validated('opening_balance')) {
                $user->transactions()->create([
                    'card_id' => $card->id,
                    'type' => TransactionType::Income,
                    'source' => 'other',
                    'amount' => $opening,
                    'description' => 'Opening balance',
                    'date' => now()->toDateString(),
                ]);
            }
        });

        return back()->with('success', 'Card added.');
    }

    public function update(CardRequest $request, Card $card): RedirectResponse
    {
        $this->authorize('update', $card);

        $card->update($request->safe()->except(['opening_balance', 'is_default']));
        if ($request->boolean('is_default')) {
            $card->makeDefault();
        }

        return back()->with('success', 'Card updated.');
    }

    public function makeDefault(Card $card): RedirectResponse
    {
        $this->authorize('update', $card);

        $card->makeDefault();

        return back()->with('success', "{$card->name} is now your default card.");
    }

    public function destroy(Request $request, Card $card): RedirectResponse
    {
        $this->authorize('delete', $card);

        if ($request->user()->cards()->count() <= 1) {
            return back()->with('error', 'You need at least one card.');
        }

        $wasDefault = $card->is_default;
        $card->delete();
        if ($wasDefault) {
            $request->user()->cards()->orderBy('id')->first()?->makeDefault();
        }

        return back()->with('success', 'Card removed. Its transactions are kept without a card.');
    }
}
