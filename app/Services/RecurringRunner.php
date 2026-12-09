<?php

namespace App\Services;

use App\Enums\TransactionType;
use App\Models\RecurringRule;
use App\Notifications\UpcomingSubscription;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class RecurringRunner
{
    /**
     * Create every transaction that is due on or before $today and move
     * each rule's next_run_at forward. Returns the number created.
     */
    public function runDue(?CarbonInterface $today = null): int
    {
        $today = ($today ?? now())->copy()->startOfDay();
        $created = 0;

        RecurringRule::query()
            ->where('is_active', true)
            ->whereDate('next_run_at', '<=', $today->toDateString())
            ->with('user')
            ->each(function (RecurringRule $rule) use ($today, &$created) {
                DB::transaction(function () use ($rule, $today, &$created) {
                    $next = $rule->next_run_at->copy();
                    while ($next->lte($today)) {
                        $rule->user->transactions()->create([
                            'card_id' => $rule->card_id ?? $rule->user->defaultCard()?->id,
                            'category_id' => $rule->category_id,
                            'recurring_rule_id' => $rule->id,
                            'type' => $rule->type,
                            'amount' => $rule->amount,
                            'description' => $rule->description,
                            'source' => $rule->type === TransactionType::Income ? ($rule->source ?? 'other') : null,
                            'date' => $next->toDateString(),
                        ]);
                        $created++;
                        $next = $rule->frequency->advance($next);
                    }
                    $rule->update(['next_run_at' => $next->toDateString()]);
                });
            });

        return $created;
    }

    /** Notify about subscriptions renewing within the reminder window. */
    public function remindUpcoming(?CarbonInterface $today = null): int
    {
        $today = ($today ?? now())->copy()->startOfDay();
        $until = $today->copy()->addDays(config('budgy.subscription_reminder_days'));
        $sent = 0;

        RecurringRule::query()
            ->where('is_active', true)
            ->where('is_subscription', true)
            ->whereDate('next_run_at', '>=', $today->toDateString())
            ->whereDate('next_run_at', '<=', $until->toDateString())
            ->with('user')
            ->each(function (RecurringRule $rule) use (&$sent) {
                if ($rule->reminded_for?->isSameDay($rule->next_run_at)) {
                    return;
                }
                $rule->user->notify(new UpcomingSubscription($rule));
                $rule->update(['reminded_for' => $rule->next_run_at->toDateString()]);
                $sent++;
            });

        return $sent;
    }
}
