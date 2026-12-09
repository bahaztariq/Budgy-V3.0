import { CategoryIcon } from '@/components/category-icon';
import { ConfirmDelete } from '@/components/forms/confirm-dialog';
import { NativeSelect } from '@/components/forms/field';
import { ContributeDialog, GoalDialog } from '@/components/forms/goal-dialogs';
import { TransactionDialog } from '@/components/forms/transaction-dialog';
import { GoalCard } from '@/components/goal-card';
import { EmptyState, PageTitle, Panel, PanelHeader } from '@/components/panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { formatDate, isInflow, useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { type Card, type Category, type Goal, type Paginated, type Transaction } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Download, Paperclip, Pencil, Plus, Receipt, Search, Target, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Filters = Partial<Record<'type' | 'category_id' | 'card_id' | 'from' | 'to' | 'search', string>>;

interface Props {
    filters: Filters;
    transactions: Paginated<Transaction>;
    summary: { count: number; inflow: number; outflow: number };
    trend: { month: string; label: string; income: number; expense: number }[];
    goals: Goal[];
    categories: Category[];
    cards: Card[];
}

const TYPE_LABELS: Record<string, string> = { income: 'Income', expense: 'Expense', transfer_in: 'Transfer in', transfer_out: 'Transfer out' };

export default function Wealth({ filters, transactions, summary, trend, goals, categories, cards }: Props) {
    const { format, convert } = useMoney();
    const [draft, setDraft] = useState<Filters>(filters);
    const [txDialog, setTxDialog] = useState<{ open: boolean; tx: Transaction | null }>({ open: false, tx: null });
    const [goalDialog, setGoalDialog] = useState<{ open: boolean; goal: Goal | null }>({ open: false, goal: null });
    const [contributeTo, setContributeTo] = useState<Goal | null>(null);
    const [confirm, setConfirm] = useState<{ url: string; title: string; description: string } | null>(null);

    const apply = (next: Filters) => {
        const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v));
        router.get(route('wealth'), clean, { preserveState: true, preserveScroll: true, replace: true });
    };
    const set = (key: keyof Filters, value: string) => {
        const next = { ...draft, [key]: value };
        setDraft(next);
        if (key !== 'search') apply(next);
    };
    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        apply(draft);
    };
    const hasFilters = Object.values(filters).some(Boolean);
    const exportUrl = route('transactions.export', Object.fromEntries(Object.entries(filters).filter(([, v]) => v)));

    const trendData = trend.map((t) => ({ ...t, income: convert(t.income), expense: convert(t.expense) }));

    return (
        <AppLayout>
            <Head title="Wealth" />
            <PageTitle title="Wealth" description="Your full history, trends and savings goals.">
                <Button variant="outline" className="bg-card border-0" asChild>
                    <a href={exportUrl}>
                        <Download /> Export CSV
                    </a>
                </Button>
                <Button variant="forest" onClick={() => setTxDialog({ open: true, tx: null })}>
                    <Plus /> Add transaction
                </Button>
            </PageTitle>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                <div className="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-1">
                    <Panel className="p-4 sm:p-5">
                        <p className="text-muted-foreground text-xs font-medium sm:text-sm">Money in</p>
                        <p className="text-positive tabular mt-1 truncate text-lg font-bold sm:text-2xl">
                            {format(summary.inflow, { compact: true })}
                        </p>
                    </Panel>
                    <Panel className="p-4 sm:p-5">
                        <p className="text-muted-foreground text-xs font-medium sm:text-sm">Money out</p>
                        <p className="text-negative tabular mt-1 truncate text-lg font-bold sm:text-2xl">
                            {format(summary.outflow, { compact: true })}
                        </p>
                    </Panel>
                    <Panel className="bg-lime text-lime-foreground p-4 sm:p-5">
                        <p className="text-xs font-medium opacity-75 sm:text-sm">Net · {summary.count} items</p>
                        <p className="tabular mt-1 truncate text-lg font-bold sm:text-2xl">
                            {format(summary.inflow - summary.outflow, { compact: true, signed: true })}
                        </p>
                    </Panel>
                </div>
                <Panel className="lg:col-span-8">
                    <PanelHeader title="Income vs expenses" />
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData} barGap={4} margin={{ left: -8, right: 4 }}>
                                <CartesianGrid vertical={false} stroke="var(--border)" />
                                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    width={48}
                                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                                />
                                <Tooltip
                                    cursor={{ fill: 'var(--muted)' }}
                                    formatter={(v) => format(Number(v) / convert(1))}
                                    contentStyle={{
                                        borderRadius: 12,
                                        border: 'none',
                                        background: 'var(--popover)',
                                        color: 'var(--popover-foreground)',
                                    }}
                                />
                                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                <Bar dataKey="income" name="Income" fill="var(--chart-1)" radius={[8, 8, 8, 8]} maxBarSize={28} />
                                <Bar dataKey="expense" name="Expenses" fill="var(--chart-2)" radius={[8, 8, 8, 8]} maxBarSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>

                <Panel className="lg:col-span-12">
                    <PanelHeader title="Transaction history" />
                    <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(5,1fr)_auto]">
                        <form onSubmit={submitSearch} className="relative sm:col-span-2 lg:col-span-1">
                            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                type="search"
                                placeholder="Search description…"
                                aria-label="Search description"
                                className="pl-9"
                                value={draft.search ?? ''}
                                onChange={(e) => setDraft({ ...draft, search: e.target.value })}
                                onBlur={() => draft.search !== filters.search && apply(draft)}
                            />
                        </form>
                        <NativeSelect aria-label="Type" value={draft.type ?? ''} onChange={(e) => set('type', e.target.value)}>
                            <option value="">All types</option>
                            {Object.entries(TYPE_LABELS).map(([v, l]) => (
                                <option key={v} value={v}>
                                    {l}
                                </option>
                            ))}
                        </NativeSelect>
                        <NativeSelect aria-label="Category" value={draft.category_id ?? ''} onChange={(e) => set('category_id', e.target.value)}>
                            <option value="">All categories</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </NativeSelect>
                        <NativeSelect aria-label="Card" value={draft.card_id ?? ''} onChange={(e) => set('card_id', e.target.value)}>
                            <option value="">All cards</option>
                            {cards.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </NativeSelect>
                        <Input type="date" aria-label="From date" value={draft.from ?? ''} onChange={(e) => set('from', e.target.value)} />
                        <Input type="date" aria-label="To date" value={draft.to ?? ''} onChange={(e) => set('to', e.target.value)} />
                        {hasFilters && (
                            <Button
                                variant="ghost"
                                onClick={() => {
                                    setDraft({});
                                    apply({});
                                }}
                            >
                                <X /> Clear
                            </Button>
                        )}
                    </div>

                    {transactions.data.length === 0 ? (
                        <EmptyState icon={Receipt} title={hasFilters ? 'No matching transactions' : 'No transactions yet'}>
                            {hasFilters ? 'Try widening your filters.' : 'Add your first income or expense to get started.'}
                        </EmptyState>
                    ) : (
                        <div className="relative -mx-2 overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead>
                                    <tr className="text-muted-foreground text-left text-xs">
                                        <th className="px-2 pb-2 font-medium">Transaction</th>
                                        <th className="px-2 pb-2 font-medium">Category</th>
                                        <th className="px-2 pb-2 font-medium">Card</th>
                                        <th className="px-2 pb-2 font-medium">Date</th>
                                        <th className="px-2 pb-2 text-right font-medium">Amount</th>
                                        <th className="w-20 px-2 pb-2">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-border divide-y">
                                    {transactions.data.map((tx) => {
                                        const inflow = isInflow(tx.type);
                                        const editable = tx.transfer_id === null;
                                        return (
                                            <tr key={tx.id} className="hover:bg-muted/60">
                                                <td className="px-2 py-2.5">
                                                    <div className="flex items-center gap-3">
                                                        <CategoryIcon icon={tx.category?.icon} color={tx.category?.color} type={tx.type} size="sm" />
                                                        <div className="min-w-0">
                                                            <p className="max-w-[260px] truncate font-semibold">{tx.description}</p>
                                                            <p className="text-muted-foreground text-xs">
                                                                {TYPE_LABELS[tx.type]}
                                                                {tx.source ? ` · ${tx.source}` : ''}
                                                            </p>
                                                        </div>
                                                        {tx.receipt_url && (
                                                            <a
                                                                href={tx.receipt_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="text-muted-foreground hover:text-foreground"
                                                                aria-label="View receipt"
                                                            >
                                                                <Paperclip className="size-3.5" />
                                                            </a>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="text-muted-foreground px-2 py-2.5">{tx.category?.name ?? '—'}</td>
                                                <td className="text-muted-foreground px-2 py-2.5">
                                                    {tx.card ? `${tx.card.name}${tx.card.last4 ? ` ·${tx.card.last4}` : ''}` : '—'}
                                                </td>
                                                <td className="text-muted-foreground px-2 py-2.5 whitespace-nowrap">{formatDate(tx.date)}</td>
                                                <td
                                                    className={cn(
                                                        'tabular px-2 py-2.5 text-right font-bold whitespace-nowrap',
                                                        inflow ? 'text-positive' : 'text-negative',
                                                    )}
                                                >
                                                    {inflow ? '+' : '-'}
                                                    {format(tx.amount)}
                                                </td>
                                                <td className="px-2 py-2.5 text-right whitespace-nowrap">
                                                    {editable && (
                                                        <>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8"
                                                                aria-label="Edit"
                                                                onClick={() => setTxDialog({ open: true, tx })}
                                                            >
                                                                <Pencil className="size-3.5" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8"
                                                                aria-label="Delete"
                                                                onClick={() =>
                                                                    setConfirm({
                                                                        url: route('transactions.destroy', tx.id),
                                                                        title: 'Delete transaction?',
                                                                        description: `"${tx.description}" will be removed and card balances recalculated.`,
                                                                    })
                                                                }
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {transactions.last_page > 1 && (
                        <nav className="mt-4 flex flex-wrap items-center justify-between gap-2" aria-label="Pagination">
                            <p className="text-muted-foreground text-sm">
                                {transactions.from}–{transactions.to} of {transactions.total}
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {transactions.links.map((l, i) => (
                                    <Link
                                        key={i}
                                        href={l.url ?? '#'}
                                        preserveScroll
                                        preserveState
                                        className={cn(
                                            'min-w-9 rounded-full px-3 py-1.5 text-center text-sm font-semibold',
                                            l.active ? 'bg-forest text-forest-foreground' : 'bg-muted',
                                            !l.url && 'pointer-events-none opacity-40',
                                        )}
                                    >
                                        <span dangerouslySetInnerHTML={{ __html: l.label }} />
                                    </Link>
                                ))}
                            </div>
                        </nav>
                    )}
                </Panel>

                <Panel className="scroll-mt-6 lg:col-span-12" id="goals">
                    <PanelHeader title="Savings goals">
                        <Button variant="lime" size="sm" onClick={() => setGoalDialog({ open: true, goal: null })}>
                            <Plus /> New goal
                        </Button>
                    </PanelHeader>
                    {goals.length === 0 ? (
                        <EmptyState icon={Target} title="No goals yet">
                            Create a goal and add money to it as you save.
                        </EmptyState>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {goals.map((g) => (
                                <GoalCard
                                    key={g.id}
                                    goal={g}
                                    onContribute={() => setContributeTo(g)}
                                    onEdit={() => setGoalDialog({ open: true, goal: g })}
                                    onDelete={() =>
                                        setConfirm({
                                            url: route('goals.destroy', g.id),
                                            title: `Delete "${g.name}"?`,
                                            description: 'The goal and its contribution history will be removed.',
                                        })
                                    }
                                />
                            ))}
                        </div>
                    )}
                </Panel>
            </div>

            <TransactionDialog
                open={txDialog.open}
                onOpenChange={(open) => setTxDialog((s) => ({ ...s, open }))}
                transaction={txDialog.tx}
                categories={categories}
                cards={cards}
            />
            <GoalDialog open={goalDialog.open} onOpenChange={(open) => setGoalDialog((s) => ({ ...s, open }))} goal={goalDialog.goal} />
            <ContributeDialog goal={contributeTo} onClose={() => setContributeTo(null)} />
            <ConfirmDelete
                url={confirm?.url ?? null}
                title={confirm?.title ?? ''}
                description={confirm?.description ?? ''}
                onClose={() => setConfirm(null)}
            />
        </AppLayout>
    );
}
