import { Field, NativeSelect, SegmentedControl, toAmountInput } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMoney } from '@/lib/money';
import { type Card, type Category, type Transaction } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle, Paperclip } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

type TxForm = {
    type: 'income' | 'expense';
    amount: string;
    description: string;
    date: string;
    category_id: string;
    card_id: string;
    source: string;
    receipt: File | null;
    remove_receipt: boolean;
    _method?: string;
};

const today = () => new Date().toISOString().slice(0, 10);

export function TransactionDialog({
    open,
    onOpenChange,
    transaction,
    categories,
    cards,
    defaultType = 'expense',
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    transaction?: Transaction | null;
    categories: Category[];
    cards: Card[];
    defaultType?: 'income' | 'expense';
}) {
    const { convert, toBase, symbol } = useMoney();
    const editing = !!transaction;

    const blank = (): TxForm => ({
        type: defaultType,
        amount: '',
        description: '',
        date: today(),
        category_id: '',
        card_id: String(cards.find((c) => c.is_default)?.id ?? ''),
        source: 'salary',
        receipt: null,
        remove_receipt: false,
    });

    const form = useForm<TxForm>(blank());

    useEffect(() => {
        if (!open) return;
        form.clearErrors();
        if (transaction) {
            form.setData({
                type: transaction.type === 'income' ? 'income' : 'expense',
                amount: toAmountInput(transaction.amount, convert),
                description: transaction.description,
                date: transaction.date,
                category_id: transaction.category_id ? String(transaction.category_id) : '',
                card_id: transaction.card_id ? String(transaction.card_id) : '',
                source: transaction.source ?? 'salary',
                receipt: null,
                remove_receipt: false,
            });
        } else {
            form.setData(blank());
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, transaction]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            amount: data.amount ? String(Math.round(toBase(Number(data.amount)) * 100) / 100) : '',
            category_id: data.category_id || null,
            card_id: data.card_id || null,
            source: data.type === 'income' ? data.source : null,
            remove_receipt: data.remove_receipt ? 1 : 0,
            ...(editing ? { _method: 'put' } : {}),
        }));
        const url = editing ? route('transactions.update', transaction!.id) : route('transactions.store');
        form.post(url, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    const options = categories.filter((c) => c.type === form.data.type);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-xl">{editing ? 'Edit transaction' : 'New transaction'}</DialogTitle>
                    <DialogDescription>Amounts are entered in {symbol}.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <SegmentedControl
                        value={form.data.type}
                        onChange={(type) => form.setData((d) => ({ ...d, type, category_id: '' }))}
                        options={[
                            { value: 'expense', label: 'Expense' },
                            { value: 'income', label: 'Income' },
                        ]}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <Field label={`Amount (${symbol})`} htmlFor="tx-amount" error={form.errors.amount}>
                            <Input
                                id="tx-amount"
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0.01"
                                required
                                autoFocus
                                value={form.data.amount}
                                onChange={(e) => form.setData('amount', e.target.value)}
                            />
                        </Field>
                        <Field label="Date" htmlFor="tx-date" error={form.errors.date}>
                            <Input id="tx-date" type="date" required value={form.data.date} onChange={(e) => form.setData('date', e.target.value)} />
                        </Field>
                    </div>
                    <Field label="Description" htmlFor="tx-desc" error={form.errors.description}>
                        <Input
                            id="tx-desc"
                            required
                            maxLength={255}
                            placeholder={form.data.type === 'income' ? 'e.g. Freelance project' : 'e.g. Weekly groceries'}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Category" htmlFor="tx-cat" error={form.errors.category_id}>
                            <NativeSelect id="tx-cat" value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                <option value="">Uncategorized</option>
                                {options.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </NativeSelect>
                        </Field>
                        <Field label="Card" htmlFor="tx-card" error={form.errors.card_id}>
                            <NativeSelect id="tx-card" value={form.data.card_id} onChange={(e) => form.setData('card_id', e.target.value)}>
                                <option value="">No card</option>
                                {cards.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                        {c.last4 ? ` ·${c.last4}` : ''}
                                    </option>
                                ))}
                            </NativeSelect>
                        </Field>
                    </div>
                    {form.data.type === 'income' && (
                        <Field label="Source" htmlFor="tx-source" error={form.errors.source}>
                            <NativeSelect id="tx-source" value={form.data.source} onChange={(e) => form.setData('source', e.target.value)}>
                                <option value="salary">Salary</option>
                                <option value="freelance">Freelance</option>
                                <option value="investment">Investment</option>
                                <option value="other">Other</option>
                            </NativeSelect>
                        </Field>
                    )}
                    <Field label="Receipt (optional)" htmlFor="tx-receipt" error={form.errors.receipt} hint="JPG, PNG, WEBP or PDF up to 4 MB">
                        <Input
                            id="tx-receipt"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            className="pt-2.5"
                            onChange={(e) => form.setData('receipt', e.target.files?.[0] ?? null)}
                        />
                    </Field>
                    {transaction?.receipt_url && (
                        <div className="bg-muted flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm">
                            <a
                                href={transaction.receipt_url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 font-medium underline-offset-2 hover:underline"
                            >
                                <Paperclip className="size-4" /> Current receipt
                            </a>
                            <label className="flex items-center gap-2">
                                <Checkbox checked={form.data.remove_receipt} onCheckedChange={(v) => form.setData('remove_receipt', v === true)} />
                                Remove
                            </label>
                        </div>
                    )}
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            {form.processing && <LoaderCircle className="animate-spin" />}
                            {editing ? 'Save changes' : 'Add transaction'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
