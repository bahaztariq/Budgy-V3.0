import { NativeSelect } from '@/components/forms/field';
import { EmptyState, Panel, PanelHeader } from '@/components/panel';
import { percent, useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { PieChart as PieIcon, TrendingDown, TrendingUp } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export interface Spending {
    month: string;
    months: { value: string; label: string }[];
    total: number;
    change: number | null;
    categories: { category_id: number | null; name: string; color: string; icon: string; total: number; share: number }[];
    insight: { message: string; direction: 'up' | 'down' | 'flat' | 'new'; change: number | null } | null;
}

export function SpendingCard({ spending }: { spending: Spending }) {
    const { format } = useMoney();

    const changeMonth = (month: string) =>
        router.get(route('dashboard'), { month }, { only: ['spending', 'flash'], preserveState: true, preserveScroll: true, replace: true });

    // Spending going up is bad, so "up" is shown in the negative color.
    const up = (spending.change ?? 0) > 0;

    return (
        <Panel className="flex flex-col lg:col-span-4">
            <PanelHeader title="Spending">
                <NativeSelect
                    aria-label="Month"
                    value={spending.month}
                    onChange={(e) => changeMonth(e.target.value)}
                    className="bg-muted h-9 w-auto rounded-full border-0 pr-8 text-xs font-semibold"
                >
                    {spending.months.map((m) => (
                        <option key={m.value} value={m.value}>
                            {m.label}
                        </option>
                    ))}
                </NativeSelect>
            </PanelHeader>

            {spending.categories.length === 0 ? (
                <EmptyState icon={PieIcon} title="No spending yet">
                    Expenses you add for this month will show up here.
                </EmptyState>
            ) : (
                <>
                    <div className="relative mx-auto aspect-square w-full max-w-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={spending.categories}
                                    dataKey="total"
                                    nameKey="name"
                                    innerRadius="72%"
                                    outerRadius="100%"
                                    paddingAngle={2}
                                    cornerRadius={6}
                                    stroke="none"
                                    isAnimationActive={false}
                                >
                                    {spending.categories.map((c) => (
                                        <Cell key={c.name} fill={c.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => format(Number(value))}
                                    contentStyle={{
                                        borderRadius: 12,
                                        border: 'none',
                                        background: 'var(--popover)',
                                        color: 'var(--popover-foreground)',
                                    }}
                                    itemStyle={{ color: 'var(--popover-foreground)' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-muted-foreground text-xs font-medium">Total spent</span>
                            <span className="tabular text-2xl font-bold">{format(spending.total, { compact: true })}</span>
                            {spending.change !== null && (
                                <span className={cn('flex items-center gap-0.5 text-xs font-semibold', up ? 'text-negative' : 'text-positive')}>
                                    {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                                    {percent(spending.change)}
                                </span>
                            )}
                        </div>
                    </div>

                    {spending.insight && (
                        <p
                            className={cn(
                                'mx-auto mt-4 rounded-full px-3 py-1.5 text-center text-xs font-semibold',
                                spending.insight.direction === 'up'
                                    ? 'bg-negative/12 text-negative'
                                    : 'bg-lime/40 text-lime-foreground dark:bg-lime/15 dark:text-lime',
                            )}
                        >
                            {spending.insight.message}
                        </p>
                    )}

                    <ul className="mt-5 grid gap-2.5">
                        {spending.categories.slice(0, 6).map((c) => (
                            <li key={c.name} className="flex items-center gap-2.5 text-sm">
                                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                                <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
                                <span className="text-muted-foreground tabular text-xs">{c.share}%</span>
                                <span className="tabular w-24 text-right font-semibold">{format(c.total, { compact: true })}</span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </Panel>
    );
}
