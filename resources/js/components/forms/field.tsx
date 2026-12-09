import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import * as React from 'react';

export function Field({
    label,
    error,
    htmlFor,
    children,
    className,
    hint,
}: {
    label: string;
    error?: string;
    htmlFor?: string;
    children: React.ReactNode;
    className?: string;
    hint?: string;
}) {
    return (
        <div className={cn('grid gap-1.5', className)}>
            <Label htmlFor={htmlFor}>{label}</Label>
            {children}
            {hint && !error && <p className="text-muted-foreground text-xs">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

export const NativeSelect = React.forwardRef<HTMLSelectElement, React.ComponentProps<'select'>>(({ className, ...props }, ref) => (
    <select
        ref={ref}
        className={cn(
            'border-input bg-background focus-visible:ring-ring flex h-11 w-full rounded-xl border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50',
            className,
        )}
        {...props}
    />
));
NativeSelect.displayName = 'NativeSelect';

export function SegmentedControl<T extends string>({
    value,
    onChange,
    options,
    className,
}: {
    value: T;
    onChange: (value: T) => void;
    options: { value: T; label: string }[];
    className?: string;
}) {
    return (
        <div role="radiogroup" className={cn('bg-muted grid auto-cols-fr grid-flow-col gap-1 rounded-full p-1', className)}>
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    onClick={() => onChange(o.value)}
                    className={cn(
                        'rounded-full px-3 py-1.5 text-sm font-semibold transition-colors',
                        value === o.value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

export const SWATCHES = ['#1f4d1a', '#b5ec6f', '#7cc6a4', '#f4c76b', '#8fb3ff', '#f59e8b', '#c4a7f5', '#5fb0c9', '#3f6f2a', '#6b7280'];

export function ColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return (
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
            {SWATCHES.map((c) => (
                <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={value === c}
                    aria-label={c}
                    onClick={() => onChange(c)}
                    className={cn('ring-offset-card size-8 rounded-full ring-offset-2 transition', value === c && 'ring-foreground ring-2')}
                    style={{ backgroundColor: c }}
                />
            ))}
        </div>
    );
}

/** Round to 2 decimals for amounts typed in the display currency. */
export function toAmountInput(value: number | string | null | undefined, convert: (v: number) => number): string {
    if (value === null || value === undefined || value === '') return '';
    return String(Math.round(convert(Number(value)) * 100) / 100);
}
