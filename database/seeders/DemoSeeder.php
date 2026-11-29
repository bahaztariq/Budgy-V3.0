<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use App\Notifications\BudgetThresholdReached;
use App\Services\TransferService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * A demo account (demo@budgy.test / password) with ~3 months of
 * realistic Moroccan-dirham activity, plus a friend to transfer with.
 */
class DemoSeeder extends Seeder
{
    public function run(TransferService $transfers): void
    {
        mt_srand(2026);

        $demo = User::factory()->create([
            'name' => 'Yasmine El Idrissi',
            'email' => 'demo@budgy.test',
            'avatar' => '/images/profile.png',
            'monthly_income_target' => 20000,
        ]);
        $friend = User::factory()->create([
            'name' => 'Karim Bennani',
            'email' => 'karim@budgy.test',
        ]);

        $main = $demo->defaultCard();
        $main->update(['name' => 'Everyday card', 'brand' => 'visa', 'color' => '#1f4d1a']);
        $savings = $demo->cards()->create(['name' => 'Savings', 'brand' => 'mastercard', 'last4' => '8841', 'color' => '#3f6f2a']);
        $cash = $demo->cards()->create(['name' => 'Cash wallet', 'brand' => 'cash', 'last4' => null, 'color' => '#6b7280']);

        $cat = $this->categories($demo);

        $start = now()->startOfMonth()->subMonthsNoOverflow(2);
        $opening = $start->copy()->subDay();
        foreach ([[$main, 6500], [$savings, 18000], [$cash, 600]] as [$card, $amount]) {
            $this->tx($demo, 'income', $amount, 'Opening balance', $opening, $card->id, $cat['Other income'], 'other');
        }

        $today = now()->startOfDay();
        for ($m = 0; $m < 3; $m++) {
            $month = $start->copy()->addMonthsNoOverflow($m);
            $day = fn (int $d) => $month->copy()->day(min($d, $month->daysInMonth));
            $past = fn (Carbon $d) => $d->lte($today);

            // Income
            foreach ([[1, 'Salary — Atlas Digital', 14000, 'salary', 'Salary'],
                [rand(8, 14), 'Freelance: landing page', rand(18, 32) * 100, 'freelance', 'Freelance'],
                [rand(18, 26), 'Freelance: logo refresh', rand(8, 16) * 100, 'freelance', 'Freelance'],
                [15, 'Dividends', rand(250, 450), 'investment', 'Investments']] as [$d, $desc, $amt, $src, $c]) {
                if ($past($day($d))) {
                    $this->tx($demo, 'income', $amt, $desc, $day($d), $main->id, $cat[$c], $src);
                }
            }

            // Fixed expenses
            $fixed = [
                [2, 'Apartment rent', 4500 + ($m === 2 ? 380 : 0), 'Rent'],
                [5, 'Electricity & water', rand(380, 520), 'Utilities'],
                [6, 'Internet & mobile plan', 349, 'Utilities'],
                [10, 'Gym membership', 300, 'Health'],
                [12, 'Video streaming', 65, 'Entertainment'],
                [20, 'Music streaming', 60, 'Entertainment'],
            ];
            foreach ($fixed as [$d, $desc, $amt, $c]) {
                if ($past($day($d))) {
                    $this->tx($demo, 'expense', $amt, $desc, $day($d), $main->id, $cat[$c]);
                }
            }

            // Variable expenses
            $variable = [
                'Groceries' => [['Marjane groceries', 'Weekly market', 'Bakery & dairy', 'Supermarket run'], 7, 90, 520],
                'Transport' => [['Tram card top-up', 'Taxi', 'Fuel', 'Train to Rabat'], 6, 20, 180],
                'Dining out' => [['Lunch with team', 'Café', 'Dinner out', 'Pizza night'], 6, 45, 320],
                'Shopping' => [['Clothes', 'Books', 'Home supplies', 'Electronics accessory'], 3, 120, 650],
                'Health' => [['Pharmacy', 'Dentist'], 1, 80, 400],
            ];
            foreach ($variable as $c => [$labels, $count, $min, $max]) {
                $count += $m === 2 && $c === 'Dining out' ? 2 : 0;
                for ($i = 0; $i < $count; $i++) {
                    $date = $day(rand(1, 28));
                    if ($past($date)) {
                        $card = $c === 'Transport' && rand(0, 1) ? $cash->id : $main->id;
                        $this->tx($demo, 'expense', rand($min, $max) + rand(0, 99) / 100, $labels[array_rand($labels)], $date, $card, $cat[$c]);
                    }
                }
            }

            // Move some money to savings each month
            if ($past($day(3))) {
                $this->tx($demo, 'expense', 2000, 'Transfer to savings', $day(3), $main->id, $cat['Savings']);
                $this->tx($demo, 'income', 2000, 'From everyday card', $day(3), $savings->id, $cat['Other income'], 'other');
            }
        }

        // Savings goals with contributions over the three months
        $goals = [
            ['Emergency fund', 30000, '#b5ec6f', now()->addMonths(10), [3000, 2500, 2200]],
            ['Summer trip to Chefchaouen', 8000, '#7cc6a4', now()->addMonths(7), [800, 1200, 1500]],
            ['New laptop', 12000, '#f4c76b', now()->addMonths(3), [2500, 3000, 1800]],
        ];
        foreach ($goals as [$name, $target, $color, $deadline, $amounts]) {
            $goal = $demo->goals()->create([
                'name' => $name, 'target_amount' => $target, 'color' => $color, 'deadline' => $deadline->toDateString(),
            ]);
            foreach ($amounts as $i => $amount) {
                $goal->contribute($amount, $start->copy()->addMonthsNoOverflow($i)->day(4));
            }
        }

        // Recurring rules & subscriptions
        $nextMonth = now()->startOfMonth()->addMonthNoOverflow();
        $rules = [
            ['income', 14000, 'Salary — Atlas Digital', 'salary', $nextMonth->copy()->day(1), false, 'Salary'],
            ['expense', 4880, 'Apartment rent', null, $nextMonth->copy()->day(2), false, 'Rent'],
            ['expense', 65, 'Video streaming', null, now()->addDays(2), true, 'Entertainment'],
            ['expense', 60, 'Music streaming', null, now()->addDays(9), true, 'Entertainment'],
            ['expense', 300, 'Gym membership', null, now()->addDays(12), true, 'Health'],
            ['expense', 349, 'Internet & mobile plan', null, now()->addDays(6), true, 'Utilities'],
        ];
        foreach ($rules as [$type, $amount, $desc, $source, $next, $isSub, $c]) {
            $demo->recurringRules()->create([
                'type' => $type, 'amount' => $amount, 'description' => $desc, 'source' => $source,
                'frequency' => 'monthly', 'next_run_at' => $next->toDateString(), 'is_subscription' => $isSub,
                'card_id' => $main->id, 'category_id' => $cat[$c]->id,
            ]);
        }

        // Friend activity: an earlier transfer and a pending request
        $friend->transactions()->create([
            'card_id' => $friend->defaultCard()->id, 'type' => 'income', 'source' => 'salary',
            'amount' => 9000, 'description' => 'Salary', 'date' => now()->startOfMonth()->toDateString(),
        ]);
        $transfers->send($demo, $friend, 150, 'Football pitch');
        $transfers->request($friend, $demo, 250, 'Concert tickets');

        // Historical alerts were all stamped "now" while seeding; keep only
        // one alert per category that is over a threshold this month.
        $demo->notifications()->where('type', BudgetThresholdReached::class)->delete();
        foreach ($cat as $category) {
            if (! $category->monthly_limit) {
                continue;
            }
            $spent = (float) $demo->transactions()->where('category_id', $category->id)
                ->where('type', 'expense')->inMonth(now())->sum('amount');
            $pct = $spent / (float) $category->monthly_limit * 100;
            $threshold = collect(config('budgy.budget_thresholds'))->sortDesc()->first(fn ($t) => $pct >= $t);
            if ($threshold) {
                $demo->notify(new BudgetThresholdReached($category, $threshold, $spent));
            }
        }
    }

    /** @return array<string, Category> */
    private function categories(User $user): array
    {
        $defs = [
            ['Rent', 'expense', 'home', '#1f4d1a', 4800],
            ['Groceries', 'expense', 'shopping-cart', '#b5ec6f', 2600],
            ['Transport', 'expense', 'bus', '#7cc6a4', 1100],
            ['Dining out', 'expense', 'utensils', '#f4c76b', 1800],
            ['Utilities', 'expense', 'zap', '#8fb3ff', 900],
            ['Shopping', 'expense', 'shopping-bag', '#f59e8b', 2000],
            ['Health', 'expense', 'heart-pulse', '#c4a7f5', 800],
            ['Entertainment', 'expense', 'clapperboard', '#5fb0c9', 200],
            ['Savings', 'expense', 'piggy-bank', '#3f6f2a', null],
            ['Salary', 'income', 'briefcase', '#1f4d1a', null],
            ['Freelance', 'income', 'laptop', '#b5ec6f', null],
            ['Investments', 'income', 'trending-up', '#7cc6a4', null],
            ['Other income', 'income', 'coins', '#9ca3af', null],
        ];

        $out = [];
        foreach ($defs as [$name, $type, $icon, $color, $limit]) {
            $out[$name] = $user->categories()->create(compact('name', 'type', 'icon', 'color') + ['monthly_limit' => $limit]);
        }

        return $out;
    }

    private function tx(User $user, string $type, float $amount, string $desc, Carbon $date, ?int $cardId, Category $category, ?string $source = null): void
    {
        $user->transactions()->create([
            'card_id' => $cardId,
            'category_id' => $category->id,
            'type' => $type,
            'amount' => round($amount, 2),
            'description' => $desc,
            'date' => $date->toDateString(),
            'source' => $type === 'income' ? $source : null,
        ]);
    }
}
