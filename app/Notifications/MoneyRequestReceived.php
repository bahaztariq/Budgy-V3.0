<?php

namespace App\Notifications;

use App\Models\Transfer;
use App\Services\CurrencyService;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class MoneyRequestReceived extends Notification
{
    use Queueable;

    public function __construct(public Transfer $transfer) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        $amount = app(CurrencyService::class)->format((float) $this->transfer->amount);

        return [
            'kind' => 'request',
            'title' => 'New money request',
            'body' => "{$this->transfer->fromUser->name} requested {$amount}".($this->transfer->note ? " for \"{$this->transfer->note}\"" : '').'.',
            'transfer_id' => $this->transfer->id,
            'url' => route('dashboard', absolute: false),
        ];
    }
}
