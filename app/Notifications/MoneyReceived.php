<?php

namespace App\Notifications;

use App\Models\Transfer;
use App\Services\CurrencyService;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class MoneyReceived extends Notification
{
    use Queueable;

    public function __construct(public Transfer $transfer, public string $fromName) {}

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
            'kind' => 'transfer',
            'title' => 'Money received',
            'body' => "{$this->fromName} sent you {$amount}.",
            'transfer_id' => $this->transfer->id,
            'url' => route('wealth', absolute: false),
        ];
    }
}
