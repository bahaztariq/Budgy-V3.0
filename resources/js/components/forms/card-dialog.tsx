import { ColorPicker, Field, NativeSelect } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMoney } from '@/lib/money';
import { type Card } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

type CardForm = { name: string; brand: string; last4: string; color: string; is_default: boolean; opening_balance: string };

export function CardDialog({ open, onOpenChange, card }: { open: boolean; onOpenChange: (o: boolean) => void; card?: Card | null }) {
    const { toBase, symbol } = useMoney();
    const form = useForm<CardForm>({ name: '', brand: 'visa', last4: '', color: '#1f4d1a', is_default: false, opening_balance: '' });

    useEffect(() => {
        if (!open) return;
        form.clearErrors();
        form.setData(
            card
                ? {
                      name: card.name,
                      brand: card.brand,
                      last4: card.last4 ?? '',
                      color: card.color ?? '#1f4d1a',
                      is_default: card.is_default,
                      opening_balance: '',
                  }
                : { name: '', brand: 'visa', last4: '', color: '#1f4d1a', is_default: false, opening_balance: '' },
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, card]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            last4: d.last4 || null,
            opening_balance: d.opening_balance ? String(Math.round(toBase(Number(d.opening_balance)) * 100) / 100) : null,
        }));
        const opts = { preserveScroll: true, onSuccess: () => onOpenChange(false) };
        if (card) form.put(route('cards.update', card.id), opts);
        else form.post(route('cards.store'), opts);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-xl">{card ? 'Edit card' : 'Add a card'}</DialogTitle>
                    <DialogDescription>Cards group your transactions; balances update automatically.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <Field label="Name" htmlFor="card-name" error={form.errors.name}>
                        <Input
                            id="card-name"
                            required
                            autoFocus
                            maxLength={60}
                            placeholder="e.g. Travel card"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Type" htmlFor="card-brand" error={form.errors.brand}>
                            <NativeSelect id="card-brand" value={form.data.brand} onChange={(e) => form.setData('brand', e.target.value)}>
                                <option value="visa">Visa</option>
                                <option value="mastercard">Mastercard</option>
                                <option value="cash">Cash</option>
                                <option value="other">Other</option>
                            </NativeSelect>
                        </Field>
                        <Field label="Last 4 digits" htmlFor="card-last4" error={form.errors.last4}>
                            <Input
                                id="card-last4"
                                inputMode="numeric"
                                pattern="[0-9]{4}"
                                maxLength={4}
                                placeholder="1234"
                                value={form.data.last4}
                                onChange={(e) => form.setData('last4', e.target.value.replace(/\D/g, ''))}
                            />
                        </Field>
                    </div>
                    {!card && (
                        <Field
                            label={`Opening balance (${symbol})`}
                            htmlFor="card-opening"
                            error={form.errors.opening_balance}
                            hint="Recorded as an income transaction on this card"
                        >
                            <Input
                                id="card-opening"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0"
                                value={form.data.opening_balance}
                                onChange={(e) => form.setData('opening_balance', e.target.value)}
                            />
                        </Field>
                    )}
                    <Field label="Color" error={form.errors.color}>
                        <ColorPicker value={form.data.color} onChange={(c) => form.setData('color', c)} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm font-medium">
                        <Checkbox checked={form.data.is_default} onCheckedChange={(v) => form.setData('is_default', v === true)} />
                        Use as default card
                    </label>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            {form.processing && <LoaderCircle className="animate-spin" />}
                            {card ? 'Save card' : 'Add card'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
