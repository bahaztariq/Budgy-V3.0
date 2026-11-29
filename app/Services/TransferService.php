<?php

namespace App\Services;

use App\Enums\TransactionType;
use App\Enums\TransferStatus;
use App\Enums\TransferType;
use App\Models\Transfer;
use App\Models\User;
use App\Notifications\MoneyReceived;
use App\Notifications\MoneyRequestReceived;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransferService
{
    public function __construct(private BalanceService $balances) {}

    public function send(User $from, User $to, float $amount, ?string $note = null): Transfer
    {
        $this->ensureFunds($from, $amount);

        $transfer = DB::transaction(function () use ($from, $to, $amount, $note) {
            $transfer = Transfer::create([
                'from_user_id' => $from->id,
                'to_user_id' => $to->id,
                'amount' => $amount,
                'note' => $note,
                'type' => TransferType::Send,
                'status' => TransferStatus::Completed,
                'responded_at' => now(),
            ]);
            $this->move($transfer, payer: $from, payee: $to);

            return $transfer;
        });

        $to->notify(new MoneyReceived($transfer, $from->name));

        return $transfer;
    }

    public function request(User $requester, User $payer, float $amount, ?string $note = null): Transfer
    {
        $transfer = Transfer::create([
            'from_user_id' => $requester->id,
            'to_user_id' => $payer->id,
            'amount' => $amount,
            'note' => $note,
            'type' => TransferType::Request,
            'status' => TransferStatus::Pending,
        ]);

        $payer->notify(new MoneyRequestReceived($transfer->load('fromUser')));

        return $transfer;
    }

    /** The recipient of a request pays it: money moves to the requester. */
    public function accept(Transfer $transfer): Transfer
    {
        $payer = $transfer->toUser;
        $payee = $transfer->fromUser;
        $this->ensureFunds($payer, (float) $transfer->amount);

        DB::transaction(function () use ($transfer, $payer, $payee) {
            $transfer->update(['status' => TransferStatus::Accepted, 'responded_at' => now()]);
            $this->move($transfer, $payer, $payee);
        });

        $payee->notify(new MoneyReceived($transfer, $payer->name));

        return $transfer;
    }

    public function decline(Transfer $transfer): Transfer
    {
        $transfer->update(['status' => TransferStatus::Declined, 'responded_at' => now()]);

        return $transfer;
    }

    private function move(Transfer $transfer, User $payer, User $payee): void
    {
        $note = $transfer->note ? " · {$transfer->note}" : '';

        $payer->transactions()->create([
            'card_id' => $payer->defaultCard()?->id,
            'transfer_id' => $transfer->id,
            'type' => TransactionType::TransferOut,
            'amount' => $transfer->amount,
            'description' => "Transfer to {$payee->name}{$note}",
            'date' => now()->toDateString(),
        ]);

        $payee->transactions()->create([
            'card_id' => $payee->defaultCard()?->id,
            'transfer_id' => $transfer->id,
            'type' => TransactionType::TransferIn,
            'amount' => $transfer->amount,
            'description' => "Transfer from {$payer->name}{$note}",
            'date' => now()->toDateString(),
        ]);
    }

    private function ensureFunds(User $payer, float $amount): void
    {
        if ($this->balances->balance($payer) < $amount) {
            throw ValidationException::withMessages(['amount' => 'Insufficient balance for this transfer.']);
        }
    }
}
