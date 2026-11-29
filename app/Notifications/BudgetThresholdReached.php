<?php

namespace App\Notifications;

use App\Models\Category;
use App\Services\CurrencyService;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BudgetThresholdReached extends Notification
{
    use Queueable;

    public function __construct(
        public Category $category,
        public int $threshold,
        public float $spent,
    ) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function title(): string
    {
        return $this->threshold >= 100
            ? "{$this->category->name} budget exceeded"
            : "{$this->category->name} budget at {$this->threshold}%";
    }

    public function body(): string
    {
        $currency = app(CurrencyService::class);

        return sprintf(
            "You've spent %s of your %s monthly limit for %s.",
            $currency->format($this->spent),
            $currency->format((float) $this->category->monthly_limit),
            $this->category->name,
        );
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Budgy: '.$this->title())
            ->greeting("Hello {$notifiable->name},")
            ->line($this->body())
            ->action('Review your budgets', route('tools'))
            ->line('Tip: adjust the limit or review recent expenses to stay on track.');
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'budget',
            'title' => $this->title(),
            'body' => $this->body(),
            'category_id' => $this->category->id,
            'threshold' => $this->threshold,
            'url' => route('tools', absolute: false),
        ];
    }
}
