# Budgy

Budgy is a personal finance app for tracking income and spending, budgeting by category, saving toward goals and sending money between users. It is built with **Laravel 12** and **React** (Inertia, TypeScript, Tailwind CSS v4, shadcn/ui, Recharts), starting from the official Laravel React starter kit.

## Features

- **Overview**: active balance (MAD / USD / EUR display switch, hide toggle, copyable account number), Transfer & Request modals, savings-goal summary, spending donut by category with month picker and insight ("Rent spending is up 8.4%"), earnings by source against a monthly target, latest transactions with pending money requests to accept or decline, and a month-end forecast based on your daily spending rate.
- **Wealth**: filterable transaction history (type, category, card, date range, search), add/edit/delete with optional receipt upload, 6-month income vs expense chart, and savings goals with "add money".
- **Cards**: cards with live balances, a default card, monthly in/out and recent activity.
- **Tools**: categories with monthly limits and progress bars, recurring transactions & subscriptions with upcoming payments, CSV export, display currency, income target, and links to profile, password and appearance settings.
- **Notifications** (bell in the top bar): budget alerts at 80% / 100% (also sent by email), incoming money requests, money received, and subscriptions renewing within 3 days.
- **Recurring engine**: `php artisan budgy:run-recurring` creates due transactions (it also catches up on missed runs) and sends reminders. It is scheduled daily at 06:00.
- Dark mode, plus a responsive layout down to phone width with a bottom tab bar.

All amounts are stored in MAD. USD and EUR are display conversions using the static rates in `config/budgy.php`.

## Requirements

- PHP 8.2+ with `pdo_sqlite` (or `pdo_mysql`)
- Composer
- Node.js 20+ and npm

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite   # SQLite is the default
php artisan migrate --seed
php artisan storage:link         # for receipt uploads
composer run dev
```

Open http://localhost:8000.

**Demo login:** `demo@budgy.test` / `password`. This account has about 3 months of MAD activity. A second user, `karim@budgy.test` / `password`, is there to try transfers and requests.

### Using MySQL instead of SQLite

In `.env`, set `DB_CONNECTION=mysql` and fill in `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD`. Then run `php artisan migrate --seed`.

### Scheduler & mail

- To have recurring transactions created automatically, run `php artisan schedule:work` locally, or add the usual `schedule:run` cron entry in production.
- Mail uses the `log` driver by default, so budget alert emails go to `storage/logs/laravel.log`. Configure `MAIL_*` in `.env` to actually send them.

## Quality checks

```bash
php artisan test     # PHPUnit feature tests
npm run build
npm run lint
npm run types        # tsc --noEmit
npm run format:check
vendor/bin/pint --test
```

## Project layout

- `app/Services`: `BalanceService`, `InsightsService`, `CurrencyService`, `TransferService`, `BudgetMonitor`, `RecurringRunner`
- `app/Policies`: users can only see and change their own data
- `app/Http/Requests`: validation for every form
- `app/Observers/TransactionObserver.php`: keeps card balances in sync and triggers budget alerts
- `resources/js/pages`: `overview`, `wealth`, `cards`, `tools`, `welcome`, plus the starter kit's auth and settings pages
