import { Field } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMoney } from '@/lib/money';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

type TransferForm = { type: 'send' | 'request'; recipient: string; amount: string; note: string };

export function TransferDialog({ mode, onOpenChange }: { mode: 'send' | 'request' | null; onOpenChange: (open: boolean) => void }) {
    const { toBase, symbol, format } = useMoney();
    const form = useForm<TransferForm>({ type: 'send', recipient: '', amount: '', note: '' });

    useEffect(() => {
        if (mode) {
            form.reset();
            form.clearErrors();
            form.setData('type', mode);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, amount: d.amount ? String(Math.round(toBase(Number(d.amount)) * 100) / 100) : '' }));
        form.post(route('transfers.store'), { preserveScroll: true, onSuccess: () => onOpenChange(false) });
    };

    const sending = mode === 'send';

    return (
        <Dialog open={mode !== null} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-xl">{sending ? 'Transfer money' : 'Request money'}</DialogTitle>
                    <DialogDescription>
                        {sending
                            ? 'Send money instantly to another Budgy user from your default card.'
                            : 'Ask another Budgy user to pay you. They can accept or decline.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <Field
                        label={sending ? 'Recipient' : 'Request from'}
                        htmlFor="tr-recipient"
                        error={form.errors.recipient}
                        hint="Email or 12-digit account number"
                    >
                        <Input
                            id="tr-recipient"
                            required
                            autoFocus
                            placeholder="karim@budgy.test"
                            value={form.data.recipient}
                            onChange={(e) => form.setData('recipient', e.target.value)}
                        />
                    </Field>
                    <Field label={`Amount (${symbol})`} htmlFor="tr-amount" error={form.errors.amount}>
                        <Input
                            id="tr-amount"
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            min="0.01"
                            required
                            value={form.data.amount}
                            onChange={(e) => form.setData('amount', e.target.value)}
                        />
                    </Field>
                    <Field label="Note (optional)" htmlFor="tr-note" error={form.errors.note}>
                        <Input
                            id="tr-note"
                            maxLength={120}
                            placeholder="What's it for?"
                            value={form.data.note}
                            onChange={(e) => form.setData('note', e.target.value)}
                        />
                    </Field>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            {form.processing && <LoaderCircle className="animate-spin" />}
                            {sending ? 'Send' : 'Request'} {form.data.amount ? format(toBase(Number(form.data.amount))) : ''}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
