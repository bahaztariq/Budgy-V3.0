import AppLogoIcon from '@/components/app-logo-icon';
import { CardDialog } from '@/components/forms/card-dialog';
import { ConfirmDelete } from '@/components/forms/confirm-dialog';
import { EmptyState, PageTitle, Panel, PanelHeader, Pill } from '@/components/panel';
import { TransactionRow } from '@/components/transaction-row';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { type Card, type Transaction } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDownLeft, ArrowUpRight, CreditCard, Pencil, Plus, Receipt, Star, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';

type CardWithStats = Card & { balance: string; month_in: number; month_out: number; transactions_count: number; recent: Transaction[] };

function BrandMark({ brand }: { brand: Card['brand'] }) {
    if (brand === 'mastercard') {
        return (
            <span className="flex" aria-label="Mastercard">
                <span className="size-7 rounded-full bg-white/80" />
                <span className="-ml-3 size-7 rounded-full bg-white/45" />
            </span>
        );
    }
    if (brand === 'cash') return <Wallet className="size-6 opacity-90" aria-label="Cash" />;
    if (brand === 'visa') return <span className="text-lg font-black tracking-tight italic">VISA</span>;
    return <CreditCard className="size-6 opacity-90" />;
}

/** A credit-card-shaped tile in the card's own color. */
function CardVisual({ card, selected, onClick }: { card: CardWithStats; selected: boolean; onClick: () => void }) {
    const { format } = useMoney();
    const color = card.color ?? '#1f4d1a';

    return (
        <button
            onClick={onClick}
            aria-pressed={selected}
            className={cn(
                'relative flex aspect-[1.6] w-72 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] p-5 text-left text-white transition sm:w-80',
                selected ? 'ring-lime ring-offset-background ring-4 ring-offset-2' : 'opacity-85 hover:opacity-100',
            )}
            style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}cc 55%, #0c0f0b 160%)` }}
        >
            <AppLogoIcon className="absolute -right-6 -bottom-8 size-44 text-white/10" />
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-semibold opacity-80">{card.name}</p>
                    {card.is_default && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                            <Star className="size-3 fill-current" /> Default
                        </span>
                    )}
                </div>
                <BrandMark brand={card.brand} />
            </div>
            <div>
                <p className="text-xs opacity-75">Balance</p>
                <p className="tabular text-2xl font-bold tracking-tight">{format(card.balance)}</p>
                <p className="tabular mt-1 text-sm tracking-[0.2em] opacity-80">
                    {card.last4 ? `•••• •••• •••• ${card.last4}` : card.brand === 'cash' ? 'Cash' : '••••'}
                </p>
            </div>
        </button>
    );
}

export default function Cards({ cards }: { cards: CardWithStats[] }) {
    const { format } = useMoney();
    const [selectedId, setSelectedId] = useState<number | null>(cards[0]?.id ?? null);
    const [dialog, setDialog] = useState<{ open: boolean; card: Card | null }>({ open: false, card: null });
    const [confirmUrl, setConfirmUrl] = useState<string | null>(null);

    const selected = cards.find((c) => c.id === selectedId) ?? cards[0];
    const total = cards.reduce((sum, c) => sum + Number(c.balance), 0);

    return (
        <AppLayout>
            <Head title="Cards" />
            <PageTitle title="Cards" description={`${cards.length} cards · ${format(total)} across all of them`}>
                <Button variant="forest" onClick={() => setDialog({ open: true, card: null })}>
                    <Plus /> Add card
                </Button>
            </PageTitle>

            <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-2.5 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                {cards.map((c) => (
                    <CardVisual key={c.id} card={c} selected={c.id === selected?.id} onClick={() => setSelectedId(c.id)} />
                ))}
                <button
                    onClick={() => setDialog({ open: true, card: null })}
                    className="border-border text-muted-foreground hover:text-foreground flex aspect-[1.6] w-48 shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed font-semibold"
                >
                    <Plus className="size-6" /> New card
                </button>
            </div>

            {selected && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                    <Panel className="flex flex-col gap-5 lg:col-span-4">
                        <PanelHeader title={selected.name}>
                            {selected.is_default ? (
                                <Pill className="bg-lime text-lime-foreground">
                                    <Star className="size-3 fill-current" /> Default
                                </Pill>
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => router.post(route('cards.default', selected.id), {}, { preserveScroll: true })}
                                >
                                    <Star /> Set default
                                </Button>
                            )}
                        </PanelHeader>
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Card balance</p>
                            <p className="tabular text-4xl font-bold tracking-tight">{format(selected.balance)}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-surface rounded-2xl p-4">
                                <ArrowDownLeft className="text-positive size-5" />
                                <p className="tabular mt-2 text-lg font-bold">{format(selected.month_in, { compact: true })}</p>
                                <p className="text-muted-foreground text-xs font-medium">In this month</p>
                            </div>
                            <div className="bg-surface rounded-2xl p-4">
                                <ArrowUpRight className="text-negative size-5" />
                                <p className="tabular mt-2 text-lg font-bold">{format(selected.month_out, { compact: true })}</p>
                                <p className="text-muted-foreground text-xs font-medium">Out this month</p>
                            </div>
                        </div>
                        <div className="mt-auto flex gap-2">
                            <Button variant="outline" className="flex-1" onClick={() => setDialog({ open: true, card: selected })}>
                                <Pencil /> Edit
                            </Button>
                            <Button
                                variant="outline"
                                className="hover:text-destructive flex-1"
                                disabled={cards.length <= 1}
                                onClick={() => setConfirmUrl(route('cards.destroy', selected.id))}
                            >
                                <Trash2 /> Remove
                            </Button>
                        </div>
                    </Panel>
                    <Panel className="lg:col-span-8">
                        <PanelHeader title="Recent activity">
                            <Link
                                href={route('wealth', { card_id: selected.id })}
                                className="text-muted-foreground hover:text-foreground text-sm font-semibold"
                            >
                                All {selected.transactions_count} transactions
                            </Link>
                        </PanelHeader>
                        {selected.recent.length === 0 ? (
                            <EmptyState icon={Receipt} title="Nothing on this card yet">
                                Pick this card when adding a transaction.
                            </EmptyState>
                        ) : (
                            <div className="divide-border divide-y">
                                {selected.recent.map((tx) => (
                                    <TransactionRow key={tx.id} tx={tx} showCategory />
                                ))}
                            </div>
                        )}
                    </Panel>
                </div>
            )}

            <CardDialog open={dialog.open} onOpenChange={(open) => setDialog((s) => ({ ...s, open }))} card={dialog.card} />
            <ConfirmDelete
                url={confirmUrl}
                title="Remove this card?"
                description="Its transactions stay in your history (without a card) and still count toward your balance."
                onClose={() => setConfirmUrl(null)}
            />
        </AppLayout>
    );
}
