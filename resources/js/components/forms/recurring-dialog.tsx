import { Field, NativeSelect, SegmentedControl, toAmountInput } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMoney } from '@/lib/money';
import { type Card, type Category, type RecurringRule } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

type RuleForm = {
    type: 'income' | 'expense';
    amount: string;
    description: string;
    source: string;
    frequency: 'monthly' | 'weekly';
    next_run_at: string;
    is_subscription: boolean;
    is_active: boolean;
    category_id: string;
    card_id: string;
};

export function RecurringDialog({
    open,
    onOpenChange,
    rule,
    categories,
    cards,
}: {
    open: boolean;
    onOpenChange: (o: boolean) => void;
    rule?: RecurringRule | null;
    categories: Category[];
    cards: Card[];
}) {
    const { convert, toBase, symbol } = useMoney();
    const blank = (): RuleForm => ({
        type: 'expense',
        amount: '',
        description: '',
        source: 'salary',
        frequency: 'monthly',
        next_run_at: new Date().toISOString().slice(0, 10),
        is_subscription: true,
        is_active: true,
        category_id: '',
        card_id: '',
    });
    const form = useForm<RuleForm>(blank());

    useEffect(() => {
        if (!open) return;
        form.clearErrors();
        form.setData(
            rule
                ? {
                      type: rule.type,
                      amount: toAmountInput(rule.amount, convert),
                      description: rule.description,
                      source: rule.source ?? 'salary',
                      frequency: rule.frequency,
                      next_run_at: rule.next_run_at,
                      is_subscription: rule.is_subscription,
                      is_active: rule.is_active,
                      category_id: rule.category_id ? String(rule.category_id) : '',
                      card_id: rule.card_id ? String(rule.card_id) : '',
                  }
                : blank(),
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, rule]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            amount: d.amount ? String(Math.round(toBase(Number(d.amount)) * 100) / 100) : '',
            source: d.type === 'income' ? d.source : null,
            category_id: d.category_id || null,
            card_id: d.card_id || null,
            is_subscription: d.type === 'expense' && d.is_subscription,
        }));
        const opts = { preserveScroll: true, onSuccess: () => onOpenChange(false) };
        if (rule) form.put(route('recurring-rules.update', rule.id), opts);
        else form.post(route('recurring-rules.store'), opts);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-xl">{rule ? 'Edit recurring transaction' : 'New recurring transaction'}</DialogTitle>
                    <DialogDescription>Budgy creates the transaction automatically on each due date.</DialogDescription>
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
                    <Field label="Description" htmlFor="rr-desc" error={form.errors.description}>
                        <Input
                            id="rr-desc"
                            required
                            autoFocus
                            maxLength={255}
                            placeholder="e.g. Music streaming"
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label={`Amount (${symbol})`} htmlFor="rr-amount" error={form.errors.amount}>
                            <Input
                                id="rr-amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                value={form.data.amount}
                                onChange={(e) => form.setData('amount', e.target.value)}
                            />
                        </Field>
                        <Field label="Repeats" htmlFor="rr-freq" error={form.errors.frequency}>
                            <NativeSelect
                                id="rr-freq"
                                value={form.data.frequency}
                                onChange={(e) => form.setData('frequency', e.target.value as RuleForm['frequency'])}
                            >
                                <option value="monthly">Monthly</option>
                                <option value="weekly">Weekly</option>
                            </NativeSelect>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Next date" htmlFor="rr-next" error={form.errors.next_run_at}>
                            <Input
                                id="rr-next"
                                type="date"
                                required
                                value={form.data.next_run_at}
                                onChange={(e) => form.setData('next_run_at', e.target.value)}
                            />
                        </Field>
                        <Field label="Category" htmlFor="rr-cat" error={form.errors.category_id}>
                            <NativeSelect id="rr-cat" value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                <option value="">Uncategorized</option>
                                {categories
                                    .filter((c) => c.type === form.data.type)
                                    .map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                            </NativeSelect>
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Card" htmlFor="rr-card" error={form.errors.card_id}>
                            <NativeSelect id="rr-card" value={form.data.card_id} onChange={(e) => form.setData('card_id', e.target.value)}>
                                <option value="">Default card</option>
                                {cards.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </NativeSelect>
                        </Field>
                        {form.data.type === 'income' && (
                            <Field label="Source" htmlFor="rr-source" error={form.errors.source}>
                                <NativeSelect id="rr-source" value={form.data.source} onChange={(e) => form.setData('source', e.target.value)}>
                                    <option value="salary">Salary</option>
                                    <option value="freelance">Freelance</option>
                                    <option value="investment">Investment</option>
                                    <option value="other">Other</option>
                                </NativeSelect>
                            </Field>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
                        {form.data.type === 'expense' && (
                            <label className="flex items-center gap-2">
                                <Checkbox checked={form.data.is_subscription} onCheckedChange={(v) => form.setData('is_subscription', v === true)} />
                                Subscription (remind me 3 days before)
                            </label>
                        )}
                        <label className="flex items-center gap-2">
                            <Checkbox checked={form.data.is_active} onCheckedChange={(v) => form.setData('is_active', v === true)} />
                            Active
                        </label>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            {form.processing && <LoaderCircle className="animate-spin" />}
                            {rule ? 'Save' : 'Schedule'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
