<?php

namespace App\Notifications;

use App\Models\RecurringRule;
use App\Services\CurrencyService;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class UpcomingSubscription extends Notification
{
    use Queueable;

    public function __construct(public RecurringRule $rule) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        $amount = app(CurrencyService::class)->format((float) $this->rule->amount);
        $days = (int) now()->startOfDay()->diffInDays($this->rule->next_run_at->copy()->startOfDay());
        $when = match ($days) {
            0 => 'today',
            1 => 'tomorrow',
            default => "in {$days} days",
        };

        return [
            'kind' => 'subscription',
            'title' => "{$this->rule->description} renews {$when}",
            'body' => "{$amount} will be charged on {$this->rule->next_run_at->format('M j')}.",
            'recurring_rule_id' => $this->rule->id,
            'url' => route('tools', absolute: false),
        ];
    }
}
