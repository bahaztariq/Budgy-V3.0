import { percent, useMoney } from '@/lib/money';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, PiggyBank, Target } from 'lucide-react';

export interface Savings {
    total_saved: number;
    this_month: number;
    change: number | null;
    active_goals: number;
    budget_total: number;
    budget_left: number;
}

export function SavingsCard({ savings }: { savings: Savings }) {
    const { format } = useMoney();
    const over = savings.budget_left < 0;

    return (
        <section className="bg-lime text-lime-foreground flex flex-col gap-5 rounded-[24px] p-5 sm:p-6 md:col-span-2 lg:col-span-5">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">Savings goals</h2>
                <Link
                    href={route('wealth') + '#goals'}
                    className="bg-lime-foreground text-lime flex size-10 items-center justify-center rounded-full"
                    aria-label="Manage goals"
                >
                    <ArrowUpRight className="size-4" />
                </Link>
            </div>
            <div>
                <p className="text-lime-foreground/70 text-sm font-medium">Total saved</p>
                <div className="mt-1 flex flex-wrap items-end gap-3">
                    <p className="tabular text-4xl leading-none font-bold tracking-tight sm:text-5xl">
                        {format(savings.total_saved, { compact: true })}
                    </p>
                    {savings.this_month > 0 && (
                        <span className="bg-lime-foreground text-lime mb-1 rounded-full px-2.5 py-1 text-xs font-bold">
                            {savings.change !== null ? percent(savings.change) : `+${format(savings.this_month, { compact: true })}`} this month
                        </span>
                    )}
                </div>
            </div>
            <div className="mt-auto grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/45 p-4 dark:bg-white/35">
                    <Target className="size-5" />
                    <p className="mt-3 text-3xl font-bold">{savings.active_goals}</p>
                    <p className="text-lime-foreground/75 text-sm font-medium">Active goals</p>
                </div>
                <div className="rounded-2xl bg-white/45 p-4 dark:bg-white/35">
                    <PiggyBank className="size-5" />
                    <p className="tabular mt-3 truncate text-2xl font-bold sm:text-3xl">{format(savings.budget_left, { compact: true })}</p>
                    <p className="text-lime-foreground/75 text-sm font-medium">{over ? 'Over budget this month' : 'Budget left this month'}</p>
                </div>
            </div>
        </section>
    );
}
