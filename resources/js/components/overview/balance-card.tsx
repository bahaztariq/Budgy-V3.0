import { TransferDialog } from '@/components/forms/transfer-dialog';
import { Panel, Pill } from '@/components/panel';
import { Button } from '@/components/ui/button';
import { useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowDownLeft, ArrowUpRight, Check, Copy, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface Forecast {
    spent_so_far: number;
    daily_rate: number;
    projected_expense: number;
    projected_balance: number;
    days_elapsed: number;
    days_in_month: number;
}

export function BalanceCard({ balance, netThisMonth, forecast }: { balance: number; netThisMonth: number; forecast: Forecast }) {
    const { auth } = usePage<SharedData>().props;
    const { format, currency, codes } = useMoney();
    const [hidden, setHidden] = useState(false);
    const [copied, setCopied] = useState(false);
    const [transfer, setTransfer] = useState<'send' | 'request' | null>(null);

    useEffect(() => setHidden(localStorage.getItem('budgy.hideBalance') === '1'), []);

    const toggleHidden = () => {
        setHidden((h) => {
            localStorage.setItem('budgy.hideBalance', h ? '0' : '1');
            return !h;
        });
    };

    const copy = async () => {
        await navigator.clipboard?.writeText(auth.user.account_number);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const setCurrency = (code: string) => {
        if (code !== currency) router.patch(route('preferences.update'), { currency: code }, { preserveScroll: true, preserveState: true });
    };

    const acct = auth.user.account_number.replace(/(\d{4})(?=\d)/g, '$1 ');
    const mask = (s: string) => (hidden ? '••••••' : s);

    return (
        <Panel className="flex flex-col gap-6 md:col-span-2 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-muted-foreground text-sm font-medium">Account number</p>
                    <div className="mt-0.5 flex items-center gap-2">
                        <span className="tabular font-semibold tracking-wide">{acct}</span>
                        <button
                            onClick={copy}
                            className="text-muted-foreground hover:text-foreground rounded-full p-1"
                            aria-label="Copy account number"
                        >
                            {copied ? <Check className="text-positive size-4" /> : <Copy className="size-4" />}
                        </button>
                    </div>
                </div>
                <div className="bg-muted flex rounded-full p-1" role="radiogroup" aria-label="Display currency">
                    {codes.map((code) => (
                        <button
                            key={code}
                            role="radio"
                            aria-checked={code === currency}
                            onClick={() => setCurrency(code)}
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-bold transition-colors',
                                code === currency ? 'bg-forest text-forest-foreground' : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {code}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
                    Active Balance
                    <button
                        onClick={toggleHidden}
                        className="hover:text-foreground rounded-full p-1"
                        aria-label={hidden ? 'Show balance' : 'Hide balance'}
                    >
                        {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                </div>
                <div className="mt-1 flex flex-wrap items-end gap-3">
                    <p className="tabular text-[2.6rem] leading-none font-bold tracking-tight sm:text-6xl">{mask(format(balance))}</p>
                    <Pill
                        className={cn('mb-1', netThisMonth >= 0 ? 'bg-lime/40 text-lime-foreground dark:text-lime' : 'bg-negative/15 text-negative')}
                    >
                        {mask(format(netThisMonth, { signed: true }))} this month
                    </Pill>
                </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2">
                <Button variant="forest" size="lg" className="px-6" onClick={() => setTransfer('send')}>
                    <ArrowUpRight /> Transfer
                </Button>
                <Button variant="outline" size="lg" className="bg-transparent px-6" onClick={() => setTransfer('request')}>
                    <ArrowDownLeft /> Request
                </Button>
                <Link
                    href={route('wealth')}
                    className="bg-lime text-lime-foreground ml-auto flex size-12 items-center justify-center rounded-full transition-transform hover:rotate-45"
                    aria-label="Open Wealth"
                >
                    <ArrowUpRight className="size-5" />
                </Link>
            </div>

            <p className="text-muted-foreground border-border flex items-start gap-2 border-t pt-4 text-sm">
                <Sparkles className="text-forest dark:text-lime mt-0.5 size-4 shrink-0" />
                <span>
                    At your current pace of <strong className="text-foreground">{format(forecast.daily_rate)}/day</strong>, you'll spend about{' '}
                    <strong className="text-foreground">{format(forecast.projected_expense, { compact: true })}</strong> this month and end with
                    roughly <strong className="text-foreground">{mask(format(forecast.projected_balance, { compact: true }))}</strong>.
                </span>
            </p>

            <TransferDialog mode={transfer} onOpenChange={(o) => !o && setTransfer(null)} />
        </Panel>
    );
}
