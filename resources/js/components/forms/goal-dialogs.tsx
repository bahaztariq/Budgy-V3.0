import { ColorPicker, Field, toAmountInput } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMoney } from '@/lib/money';
import { type Goal } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

type GoalForm = { name: string; target_amount: string; saved_amount: string; deadline: string; color: string };

const money = (toBase: (n: number) => number, v: string) => (v ? String(Math.round(toBase(Number(v)) * 100) / 100) : '');

export function GoalDialog({ open, onOpenChange, goal }: { open: boolean; onOpenChange: (o: boolean) => void; goal?: Goal | null }) {
    const { convert, toBase, symbol } = useMoney();
    const form = useForm<GoalForm>({ name: '', target_amount: '', saved_amount: '', deadline: '', color: '#b5ec6f' });

    useEffect(() => {
        if (!open) return;
        form.clearErrors();
        form.setData(
            goal
                ? {
                      name: goal.name,
                      target_amount: toAmountInput(goal.target_amount, convert),
                      saved_amount: '',
                      deadline: goal.deadline ?? '',
                      color: goal.color,
                  }
                : { name: '', target_amount: '', saved_amount: '', deadline: '', color: '#b5ec6f' },
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, goal]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            target_amount: money(toBase, d.target_amount),
            saved_amount: money(toBase, d.saved_amount),
            deadline: d.deadline || null,
        }));
        const opts = { preserveScroll: true, onSuccess: () => onOpenChange(false) };
        if (goal) form.put(route('goals.update', goal.id), opts);
        else form.post(route('goals.store'), opts);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-xl">{goal ? 'Edit goal' : 'New savings goal'}</DialogTitle>
                    <DialogDescription>Set a target and track progress as you add money.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <Field label="Name" htmlFor="goal-name" error={form.errors.name}>
                        <Input
                            id="goal-name"
                            required
                            autoFocus
                            maxLength={80}
                            placeholder="e.g. Emergency fund"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label={`Target (${symbol})`} htmlFor="goal-target" error={form.errors.target_amount}>
                            <Input
                                id="goal-target"
                                type="number"
                                step="0.01"
                                min="1"
                                required
                                value={form.data.target_amount}
                                onChange={(e) => form.setData('target_amount', e.target.value)}
                            />
                        </Field>
                        <Field label="Deadline" htmlFor="goal-deadline" error={form.errors.deadline}>
                            <Input
                                id="goal-deadline"
                                type="date"
                                value={form.data.deadline}
                                onChange={(e) => form.setData('deadline', e.target.value)}
                            />
                        </Field>
                    </div>
                    {!goal && (
                        <Field label={`Already saved (${symbol})`} htmlFor="goal-saved" error={form.errors.saved_amount}>
                            <Input
                                id="goal-saved"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0"
                                value={form.data.saved_amount}
                                onChange={(e) => form.setData('saved_amount', e.target.value)}
                            />
                        </Field>
                    )}
                    <Field label="Color" error={form.errors.color}>
                        <ColorPicker value={form.data.color} onChange={(c) => form.setData('color', c)} />
                    </Field>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            {form.processing && <LoaderCircle className="animate-spin" />}
                            {goal ? 'Save goal' : 'Create goal'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function ContributeDialog({ goal, onClose }: { goal: Goal | null; onClose: () => void }) {
    const { toBase, symbol, format } = useMoney();
    const form = useForm<{ amount: string }>({ amount: '' });

    useEffect(() => {
        if (goal) {
            form.reset();
            form.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [goal]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!goal) return;
        form.transform((d) => ({ amount: money(toBase, d.amount) }));
        form.post(route('goals.contribute', goal.id), { preserveScroll: true, onSuccess: onClose });
    };

    const remaining = goal ? Math.max(0, Number(goal.target_amount) - Number(goal.saved_amount)) : 0;

    return (
        <Dialog open={goal !== null} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-xl">Add money to {goal?.name}</DialogTitle>
                    <DialogDescription>{format(remaining)} to go.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <Field label={`Amount (${symbol})`} htmlFor="contrib-amount" error={form.errors.amount}>
                        <Input
                            id="contrib-amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            autoFocus
                            value={form.data.amount}
                            onChange={(e) => form.setData('amount', e.target.value)}
                        />
                    </Field>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            Add money
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
