import { CategoryIcon } from '@/components/category-icon';
import { formatDate, isInflow, useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { type Transaction } from '@/types';
import { Paperclip, Repeat } from 'lucide-react';

export function TransactionRow({ tx, children, showCategory = false }: { tx: Transaction; children?: React.ReactNode; showCategory?: boolean }) {
    const { format } = useMoney();
    const inflow = isInflow(tx.type);

    return (
        <div className="flex items-center gap-3 py-2.5">
            <CategoryIcon icon={tx.category?.icon} color={tx.category?.color} type={tx.type} />
            <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                    <span className="truncate">{tx.description}</span>
                    {tx.recurring_rule_id && <Repeat className="text-muted-foreground size-3 shrink-0" aria-label="Recurring" />}
                    {tx.receipt_url && <Paperclip className="text-muted-foreground size-3 shrink-0" aria-label="Has receipt" />}
                </p>
                <p className="text-muted-foreground truncate text-xs">
                    {formatDate(tx.date)}
                    {showCategory && tx.category ? ` · ${tx.category.name}` : ''}
                </p>
            </div>
            <span className={cn('tabular text-sm font-bold whitespace-nowrap', inflow ? 'text-positive' : 'text-negative')}>
                {inflow ? '+' : '-'}
                {format(tx.amount)}
            </span>
            {children}
        </div>
    );
}
