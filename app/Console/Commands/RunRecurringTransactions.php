<?php

namespace App\Console\Commands;

use App\Services\RecurringRunner;
use Illuminate\Console\Command;

class RunRecurringTransactions extends Command
{
    protected $signature = 'budgy:run-recurring';

    protected $description = 'Create due recurring transactions and send upcoming subscription reminders';

    public function handle(RecurringRunner $runner): int
    {
        $created = $runner->runDue();
        $reminded = $runner->remindUpcoming();

        $this->info("Created {$created} recurring transaction(s), sent {$reminded} subscription reminder(s).");

        return self::SUCCESS;
    }
}
