import { EmptyState, Panel, PanelHeader } from '@/components/panel';
import { TransactionRow } from '@/components/transaction-row';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useInitials } from '@/hooks/use-initials';
import { useMoney } from '@/lib/money';
import { type Transaction, type Transfer } from '@/types';
import { Link, router } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { useState } from 'react';

export function TransactionsCard({ transactions, pending }: { transactions: Transaction[]; pending: Transfer[] }) {
    const { format } = useMoney();
    const initials = useInitials();
    const [busy, setBusy] = useState<number | null>(null);

    const respond = (t: Transfer, action: 'accept' | 'decline') => {
        setBusy(t.id);
        router.post(route(`transfers.${action}`, t.id), {}, { preserveScroll: true, onFinish: () => setBusy(null) });
    };

    return (
        <Panel className="flex flex-col md:col-span-2 lg:col-span-4">
            <PanelHeader title="Transactions">
                <Link href={route('wealth')} className="text-muted-foreground hover:text-foreground text-sm font-semibold">
                    See all
                </Link>
            </PanelHeader>

            {pending.length > 0 && (
                <div className="mb-3 grid gap-2">
                    {pending.map((t) => (
                        <div key={t.id} className="bg-lime/25 dark:bg-lime/10 rounded-2xl p-3">
                            <div className="flex items-center gap-3">
                                <Avatar className="size-10">
                                    <AvatarImage src={t.from_user?.avatar ?? undefined} />
                                    <AvatarFallback className="bg-forest text-forest-foreground text-xs font-bold">
                                        {initials(t.from_user?.name ?? '?')}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{t.from_user?.name} requests</p>
                                    <p className="text-muted-foreground truncate text-xs">{t.note ?? 'Money request'}</p>
                                </div>
                                <span className="tabular text-sm font-bold">{format(t.amount)}</span>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                <Button size="sm" variant="forest" disabled={busy === t.id} onClick={() => respond(t, 'accept')}>
                                    Accept & pay
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="bg-card"
                                    disabled={busy === t.id}
                                    onClick={() => respond(t, 'decline')}
                                >
                                    Decline
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {transactions.length === 0 ? (
                <EmptyState icon={Receipt} title="No transactions yet">
                    Add your first income or expense from the Wealth tab.
                </EmptyState>
            ) : (
                <div className="divide-border -my-1 divide-y">
                    {transactions.map((tx) => (
                        <TransactionRow key={tx.id} tx={tx} />
                    ))}
                </div>
            )}
        </Panel>
    );
}
