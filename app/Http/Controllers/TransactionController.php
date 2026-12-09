<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransactionRequest;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TransactionController extends Controller
{
    public function store(TransactionRequest $request): RedirectResponse
    {
        $data = $this->payload($request);
        $data['card_id'] ??= $request->user()->defaultCard()?->id;

        $request->user()->transactions()->create($data);

        return back()->with('success', 'Transaction added.');
    }

    public function update(TransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        $this->authorize('update', $transaction);

        $data = $this->payload($request, $transaction);
        $transaction->update($data);

        return back()->with('success', 'Transaction updated.');
    }

    public function destroy(Transaction $transaction): RedirectResponse
    {
        $this->authorize('delete', $transaction);

        $transaction->delete();

        return back()->with('success', 'Transaction deleted.');
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = array_filter($request->only(WealthController::FILTERS), fn ($v) => $v !== null && $v !== '');
        $query = Transaction::query()
            ->where('user_id', $request->user()->id)
            ->filter($filters)
            ->with(['category:id,name', 'card:id,name'])
            ->orderByDesc('date')->orderByDesc('id');

        return response()->streamDownload(function () use ($query) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Date', 'Type', 'Description', 'Category', 'Card', 'Source', 'Amount (MAD)']);
            $query->chunk(500, function ($rows) use ($out) {
                foreach ($rows as $t) {
                    fputcsv($out, [
                        $t->date->toDateString(),
                        $t->type->value,
                        $t->description,
                        $t->category?->name,
                        $t->card?->name,
                        $t->source?->value,
                        number_format($t->signedAmount(), 2, '.', ''),
                    ]);
                }
            });
            fclose($out);
        }, 'budgy-transactions-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    /** @return array<string, mixed> */
    private function payload(TransactionRequest $request, ?Transaction $existing = null): array
    {
        $data = $request->safe()->except(['receipt', 'remove_receipt']);
        if ($data['type'] !== 'income') {
            $data['source'] = null;
        }

        if ($request->hasFile('receipt')) {
            if ($existing?->receipt_path) {
                Storage::disk('public')->delete($existing->receipt_path);
            }
            $data['receipt_path'] = $request->file('receipt')->store('receipts/'.$request->user()->id, 'public');
        } elseif ($existing && $request->boolean('remove_receipt') && $existing->receipt_path) {
            Storage::disk('public')->delete($existing->receipt_path);
            $data['receipt_path'] = null;
        }

        return $data;
    }
}
