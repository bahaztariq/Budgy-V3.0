import { CATEGORY_ICONS } from '@/components/category-icon';
import { ColorPicker, Field, SegmentedControl, toAmountInput } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import { type Category } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEvent, useEffect } from 'react';

type CategoryForm = { name: string; type: 'income' | 'expense'; icon: string; color: string; monthly_limit: string };

export function CategoryDialog({ open, onOpenChange, category }: { open: boolean; onOpenChange: (o: boolean) => void; category?: Category | null }) {
    const { convert, toBase, symbol } = useMoney();
    const blank: CategoryForm = { name: '', type: 'expense', icon: 'tag', color: '#b5ec6f', monthly_limit: '' };
    const form = useForm<CategoryForm>(blank);

    useEffect(() => {
        if (!open) return;
        form.clearErrors();
        form.setData(
            category
                ? {
                      name: category.name,
                      type: category.type,
                      icon: category.icon,
                      color: category.color,
                      monthly_limit: toAmountInput(category.monthly_limit ?? null, convert),
                  }
                : blank,
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, category]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            monthly_limit: d.type === 'expense' && d.monthly_limit ? String(Math.round(toBase(Number(d.monthly_limit)) * 100) / 100) : null,
        }));
        const opts = { preserveScroll: true, onSuccess: () => onOpenChange(false) };
        if (category) form.put(route('categories.update', category.id), opts);
        else form.post(route('categories.store'), opts);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-xl">{category ? 'Edit category' : 'New category'}</DialogTitle>
                    <DialogDescription>Expense categories can have a monthly limit; you'll get alerts at 80% and 100%.</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
                    <SegmentedControl
                        value={form.data.type}
                        onChange={(type) => form.setData('type', type)}
                        options={[
                            { value: 'expense', label: 'Expense' },
                            { value: 'income', label: 'Income' },
                        ]}
                    />
                    <Field label="Name" htmlFor="cat-name" error={form.errors.name}>
                        <Input
                            id="cat-name"
                            required
                            autoFocus
                            maxLength={40}
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                        />
                    </Field>
                    {form.data.type === 'expense' && (
                        <Field
                            label={`Monthly limit (${symbol})`}
                            htmlFor="cat-limit"
                            error={form.errors.monthly_limit}
                            hint="Leave empty for no limit"
                        >
                            <Input
                                id="cat-limit"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.data.monthly_limit}
                                onChange={(e) => form.setData('monthly_limit', e.target.value)}
                            />
                        </Field>
                    )}
                    <Field label="Icon" error={form.errors.icon}>
                        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Icon">
                            {Object.entries(CATEGORY_ICONS).map(([key, Icon]) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={form.data.icon === key}
                                    aria-label={key}
                                    onClick={() => form.setData('icon', key)}
                                    className={cn(
                                        'flex size-9 items-center justify-center rounded-full transition-colors',
                                        form.data.icon === key
                                            ? 'bg-lime text-lime-foreground'
                                            : 'bg-muted text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <Icon className="size-4" />
                                </button>
                            ))}
                        </div>
                    </Field>
                    <Field label="Color" error={form.errors.color}>
                        <ColorPicker value={form.data.color} onChange={(c) => form.setData('color', c)} />
                    </Field>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="forest" disabled={form.processing}>
                            {form.processing && <LoaderCircle className="animate-spin" />}
                            {category ? 'Save category' : 'Create category'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
