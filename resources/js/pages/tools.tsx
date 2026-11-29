import { CategoryIcon } from '@/components/category-icon';
import { CategoryDialog } from '@/components/forms/category-dialog';
import { ConfirmDelete } from '@/components/forms/confirm-dialog';
import { Field, NativeSelect, toAmountInput } from '@/components/forms/field';
import { RecurringDialog } from '@/components/forms/recurring-dialog';
import { EmptyState, PageTitle, Panel, PanelHeader, Pill } from '@/components/panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { formatDate, useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { type Card, type Category, type RecurringRule, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { CalendarClock, ChevronRight, Download, KeyRound, Palette, Pencil, Plus, Repeat, Tags, Trash2, UserRound } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Upcoming {
    id: number;
    description: string;
    amount: number;
    date: string;
    days: number;
    is_subscription: boolean;
    category: Pick<Category, 'icon' | 'color'> | null;
}

interface Props {
    categories: Category[];
    rules: RecurringRule[];
    upcoming: Upcoming[];
    monthlySubscriptions: number;
    cards: Card[];
}

function when(days: number) {
    if (days <= 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
}

function BudgetBar({ category }: { category: Category }) {
    const { format } = useMoney();
    const limit = Number(category.monthly_limit ?? 0);
    const spent = category.spent ?? 0;
    const pct = limit > 0 ? (spent / limit) * 100 : 0;
    const tone = pct >= 100 ? 'bg-negative' : pct >= 80 ? 'bg-[#e8a93a]' : 'bg-forest';

    return (
        <div className="mt-2">
            <div
                className="bg-muted h-2 overflow-hidden rounded-full"
                role="progressbar"
                aria-valuenow={Math.round(pct)}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div className={cn('h-full rounded-full', tone)} style={{ width: `${Math.min(100, pct)}%` }} />
            </div>
            <p className="text-muted-foreground mt-1 flex justify-between text-xs">
                <span className="tabular">
                    {format(spent, { compact: true })} of {format(limit, { compact: true })}
                </span>
                <span className={cn('font-semibold', pct >= 100 && 'text-negative')}>
                    {pct >= 100 ? `${format(spent - limit, { compact: true })} over` : `${format(limit - spent, { compact: true })} left`}
                </span>
            </p>
        </div>
    );
}

function Preferences() {
    const { auth } = usePage<SharedData>().props;
    const { codes, convert, toBase, symbol } = useMoney();
    const form = useForm({ monthly_income_target: toAmountInput(auth.user.monthly_income_target, convert) });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            monthly_income_target: d.monthly_income_target ? Math.round(toBase(Number(d.monthly_income_target)) * 100) / 100 : null,
        }));
        form.patch(route('preferences.update'), { preserveScroll: true });
    };

    return (
        <div className="grid gap-4">
            <Field label="Display currency" htmlFor="pref-currency" hint="Amounts are stored in MAD and converted with fixed rates.">
                <NativeSelect
                    id="pref-currency"
                    value={auth.user.currency}
                    onChange={(e) => router.patch(route('preferences.update'), { currency: e.target.value }, { preserveScroll: true })}
                >
                    {codes.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </NativeSelect>
            </Field>
            <form onSubmit={submit} className="flex items-end gap-2">
                <Field label={`Monthly income target (${symbol})`} htmlFor="pref-target" error={form.errors.monthly_income_target} className="flex-1">
                    <Input
                        id="pref-target"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.data.monthly_income_target}
                        onChange={(e) => form.setData('monthly_income_target', e.target.value)}
                    />
                </Field>
                <Button type="submit" variant="forest" disabled={form.processing}>
                    Save
                </Button>
            </form>
        </div>
    );
}

export default function Tools({ categories, rules, upcoming, monthlySubscriptions, cards }: Props) {
    const { format } = useMoney();
    const [catDialog, setCatDialog] = useState<{ open: boolean; category: Category | null }>({ open: false, category: null });
    const [ruleDialog, setRuleDialog] = useState<{ open: boolean; rule: RecurringRule | null }>({ open: false, rule: null });
    const [confirm, setConfirm] = useState<{ url: string; title: string; description: string } | null>(null);

    const expense = categories.filter((c) => c.type === 'expense');
    const income = categories.filter((c) => c.type === 'income');
    const monthStart = new Date();
    monthStart.setDate(1);
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const threeMonths = new Date(monthStart);
    threeMonths.setMonth(threeMonths.getMonth() - 2);

    const deleteCategory = (c: Category) =>
        setConfirm({
            url: route('categories.destroy', c.id),
            title: `Delete "${c.name}"?`,
            description: `${c.transactions_count ?? 0} transactions will become uncategorized.`,
        });

    return (
        <AppLayout>
            <Head title="Tools" />
            <PageTitle title="Tools" description="Budgets, recurring payments, exports and settings." />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                <Panel className="lg:col-span-7">
                    <PanelHeader title="Categories & monthly limits">
                        <Button variant="lime" size="sm" onClick={() => setCatDialog({ open: true, category: null })}>
                            <Plus /> New
                        </Button>
                    </PanelHeader>
                    {categories.length === 0 && (
                        <EmptyState icon={Tags} title="No categories yet">
                            Create categories to organise spending and set budgets.
                        </EmptyState>
                    )}
                    <ul className="divide-border divide-y">
                        {expense.map((c) => (
                            <li key={c.id} className="flex items-start gap-3 py-3">
                                <CategoryIcon icon={c.icon} color={c.color} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate font-semibold">{c.name}</p>
                                        <div className="-my-1 flex shrink-0">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8"
                                                aria-label={`Edit ${c.name}`}
                                                onClick={() => setCatDialog({ open: true, category: c })}
                                            >
                                                <Pencil className="size-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8"
                                                aria-label={`Delete ${c.name}`}
                                                onClick={() => deleteCategory(c)}
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                    {c.monthly_limit ? (
                                        <BudgetBar category={c} />
                                    ) : (
                                        <p className="text-muted-foreground text-xs">
                                            {format(c.spent ?? 0, { compact: true })} this month · no limit
                                        </p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                    {income.length > 0 && (
                        <div className="border-border mt-2 border-t pt-4">
                            <p className="text-muted-foreground mb-2 text-sm font-medium">Income categories</p>
                            <div className="flex flex-wrap gap-2">
                                {income.map((c) => (
                                    <span
                                        key={c.id}
                                        className="bg-muted inline-flex items-center gap-1.5 rounded-full py-1 pr-1 pl-1.5 text-sm font-medium"
                                    >
                                        <CategoryIcon icon={c.icon} color={c.color} size="sm" className="size-6" />
                                        {c.name}
                                        <button
                                            className="hover:bg-card rounded-full p-1"
                                            aria-label={`Edit ${c.name}`}
                                            onClick={() => setCatDialog({ open: true, category: c })}
                                        >
                                            <Pencil className="size-3" />
                                        </button>
                                        <button
                                            className="hover:bg-card rounded-full p-1"
                                            aria-label={`Delete ${c.name}`}
                                            onClick={() => deleteCategory(c)}
                                        >
                                            <Trash2 className="size-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </Panel>

                <div className="grid min-w-0 content-start gap-4 lg:col-span-5 lg:gap-5">
                    <Panel>
                        <PanelHeader title="Upcoming payments">
                            <Pill className="bg-muted">{format(monthlySubscriptions, { compact: true })}/mo in subscriptions</Pill>
                        </PanelHeader>
                        {upcoming.length === 0 ? (
                            <EmptyState icon={CalendarClock} title="Nothing due in the next 30 days" />
                        ) : (
                            <ul className="grid gap-2">
                                {upcoming.map((u) => (
                                    <li key={u.id} className="bg-surface flex items-center gap-3 rounded-2xl p-3">
                                        <CategoryIcon icon={u.category?.icon} color={u.category?.color} size="sm" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold">{u.description}</p>
                                            <p className="text-muted-foreground text-xs">
                                                {formatDate(u.date, { weekday: 'short', month: 'short', day: 'numeric' })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="tabular text-sm font-bold">{format(u.amount)}</p>
                                            <p className={cn('text-xs font-semibold', u.days <= 3 ? 'text-negative' : 'text-muted-foreground')}>
                                                {when(u.days)}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>

                    <Panel>
                        <PanelHeader title="Export transactions" />
                        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                            {[
                                { label: 'This month', params: { from: iso(monthStart) } },
                                { label: 'Last 3 months', params: { from: iso(threeMonths) } },
                                { label: 'Everything', params: {} },
                            ].map((o) => (
                                <Button key={o.label} variant="outline" asChild>
                                    <a href={route('transactions.export', o.params)}>
                                        <Download /> {o.label}
                                    </a>
                                </Button>
                            ))}
                        </div>
                        <p className="text-muted-foreground mt-3 text-xs">
                            CSV with date, type, description, category, card, source and signed amount in MAD.
                        </p>
                    </Panel>
                </div>

                <Panel className="lg:col-span-7">
                    <PanelHeader title="Recurring transactions">
                        <Button variant="lime" size="sm" onClick={() => setRuleDialog({ open: true, rule: null })}>
                            <Plus /> New
                        </Button>
                    </PanelHeader>
                    {rules.length === 0 ? (
                        <EmptyState icon={Repeat} title="No recurring transactions">
                            Schedule salary, rent or subscriptions and Budgy will add them for you.
                        </EmptyState>
                    ) : (
                        <ul className="divide-border divide-y">
                            {rules.map((r) => (
                                <li key={r.id} className={cn('flex items-center gap-3 py-3', !r.is_active && 'opacity-55')}>
                                    <CategoryIcon icon={r.category?.icon} color={r.category?.color} />
                                    <div className="min-w-0 flex-1">
                                        <p className="flex items-center gap-2 truncate font-semibold">
                                            <span className="truncate">{r.description}</span>
                                            {r.is_subscription && (
                                                <Pill className="bg-lime/40 text-lime-foreground dark:bg-lime/15 dark:text-lime py-0.5">
                                                    Subscription
                                                </Pill>
                                            )}
                                            {!r.is_active && <Pill className="bg-muted py-0.5">Paused</Pill>}
                                        </p>
                                        <p className="text-muted-foreground text-xs capitalize">
                                            {r.frequency} · next {formatDate(r.next_run_at)}
                                            {r.card ? ` · ${r.card.name}` : ''}
                                        </p>
                                    </div>
                                    <span className={cn('tabular text-sm font-bold', r.type === 'income' ? 'text-positive' : 'text-negative')}>
                                        {r.type === 'income' ? '+' : '-'}
                                        {format(r.amount)}
                                    </span>
                                    <div className="flex shrink-0">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8"
                                            aria-label={`Edit ${r.description}`}
                                            onClick={() => setRuleDialog({ open: true, rule: r })}
                                        >
                                            <Pencil className="size-3.5" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8"
                                            aria-label={`Delete ${r.description}`}
                                            onClick={() =>
                                                setConfirm({
                                                    url: route('recurring-rules.destroy', r.id),
                                                    title: `Stop "${r.description}"?`,
                                                    description: 'Future transactions will no longer be created. Past ones are kept.',
                                                })
                                            }
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel className="lg:col-span-5">
                    <PanelHeader title="Preferences" />
                    <Preferences />
                    <div className="border-border mt-5 grid gap-1 border-t pt-4">
                        {[
                            { href: route('profile.edit'), label: 'Profile', icon: UserRound },
                            { href: route('password.edit'), label: 'Password', icon: KeyRound },
                            { href: route('appearance'), label: 'Appearance & dark mode', icon: Palette },
                        ].map((l) => (
                            <Link
                                key={l.label}
                                href={l.href}
                                className="hover:bg-muted flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-semibold"
                            >
                                <l.icon className="text-muted-foreground size-4" />
                                <span className="flex-1">{l.label}</span>
                                <ChevronRight className="text-muted-foreground size-4" />
                            </Link>
                        ))}
                    </div>
                </Panel>
            </div>

            <CategoryDialog open={catDialog.open} onOpenChange={(open) => setCatDialog((s) => ({ ...s, open }))} category={catDialog.category} />
            <RecurringDialog
                open={ruleDialog.open}
                onOpenChange={(open) => setRuleDialog((s) => ({ ...s, open }))}
                rule={ruleDialog.rule}
                categories={categories}
                cards={cards}
            />
            <ConfirmDelete
                url={confirm?.url ?? null}
                title={confirm?.title ?? ''}
                description={confirm?.description ?? ''}
                onClose={() => setConfirm(null)}
            />
        </AppLayout>
    );
}
