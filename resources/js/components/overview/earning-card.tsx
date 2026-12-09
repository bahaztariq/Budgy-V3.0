import { Panel, PanelHeader, Pill } from '@/components/panel';
import { percent, useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { TrendingDown, TrendingUp } from 'lucide-react';

export interface Earning {
    total: number;
    change: number | null;
    target: number | null;
    sources: { source: string; label: string; total: number; share: number }[];
}

export function EarningCard({ earning }: { earning: Earning }) {
    const { format } = useMoney();
    const top = earning.sources.reduce((a, b) => (b.total > a.total ? b : a), earning.sources[0]);
    const max = Math.max(...earning.sources.map((s) => s.total), 1);
    const progress = earning.target ? Math.min(100, (earning.total / earning.target) * 100) : null;
    const up = (earning.change ?? 0) >= 0;

    return (
        <Panel className="flex flex-col lg:col-span-4">
            <PanelHeader title="Earning">
                {earning.change !== null && (
                    <Pill className={up ? 'bg-lime/40 text-lime-foreground dark:bg-lime/15 dark:text-lime' : 'bg-negative/12 text-negative'}>
                        {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                        {percent(earning.change)} vs last month
                    </Pill>
                )}
            </PanelHeader>

            <p className="text-muted-foreground text-sm font-medium">Income this month</p>
            <p className="tabular mt-1 text-4xl font-bold tracking-tight">{format(earning.total, { compact: true })}</p>

            {progress !== null && (
                <div className="bg-muted mt-4 rounded-2xl p-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="bg-card rounded-full px-2.5 py-1">Monthly target {format(earning.target!, { compact: true })}</span>
                        <span className="tabular">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="bg-card mt-2.5 h-2 overflow-hidden rounded-full">
                        <div className="bg-forest h-full rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            )}

            <ul className="mt-5 grid gap-3.5">
                {earning.sources.map((s) => {
                    const isTop = s.source === top?.source && s.total > 0;
                    return (
                        <li key={s.source}>
                            <div className="mb-1.5 flex items-center justify-between text-sm">
                                <span className="font-medium">{s.label}</span>
                                <span className="tabular font-semibold">{format(s.total, { compact: true })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="bg-muted h-7 flex-1 overflow-hidden rounded-full">
                                    {s.total > 0 && (
                                        <div
                                            className={cn(
                                                'flex h-full items-center justify-end rounded-full pr-1 transition-all',
                                                isTop ? 'bg-forest' : 'bg-lime/70',
                                            )}
                                            style={{ width: `${Math.max(s.total > 0 ? 12 : 0, (s.total / max) * 100)}%` }}
                                        >
                                            {isTop && (
                                                <span className="bg-lime text-lime-foreground rounded-full px-2 py-0.5 text-[11px] font-bold">
                                                    {s.share}%
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </Panel>
    );
}
