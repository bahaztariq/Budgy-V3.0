import { type CurrencyCode, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';

export interface MoneyOptions {
    /** Prefix positive numbers with "+" */
    signed?: boolean;
    /** Drop the decimals (e.g. for big headline numbers) */
    compact?: boolean;
    currency?: CurrencyCode;
}

/**
 * Amounts are stored in the base currency (MAD). This hook converts to the
 * user's display currency using the static rates shared by the server.
 */
export function useMoney() {
    const { currencies, auth, baseCurrency } = usePage<SharedData>().props;
    const current: CurrencyCode = auth.user?.currency ?? baseCurrency;

    const convert = useCallback(
        (amount: number | string, to: CurrencyCode = current) => {
            const value = typeof amount === 'string' ? parseFloat(amount) : amount;
            return (value / currencies[baseCurrency].rate) * currencies[to].rate;
        },
        [currencies, baseCurrency, current],
    );

    const format = useCallback(
        (amount: number | string, options: MoneyOptions = {}) => {
            const code = options.currency ?? current;
            const value = convert(amount, code);
            const formatted = new Intl.NumberFormat('en-US', {
                minimumFractionDigits: options.compact ? 0 : 2,
                maximumFractionDigits: options.compact ? 0 : 2,
            }).format(Math.abs(value));
            const sign = value < 0 ? '-' : options.signed && value > 0 ? '+' : '';
            const symbol = currencies[code].symbol;
            return code === 'MAD' ? `${sign}${formatted} ${symbol}` : `${sign}${symbol}${formatted}`;
        },
        [convert, current, currencies],
    );

    /** Convert a user-typed amount in the display currency back to MAD. */
    const toBase = useCallback(
        (amount: number) => (amount / currencies[current].rate) * currencies[baseCurrency].rate,
        [currencies, current, baseCurrency],
    );

    return { format, convert, toBase, currency: current, symbol: currencies[current].symbol, codes: Object.keys(currencies) as CurrencyCode[] };
}

export function percent(value: number | null | undefined, digits = 1): string {
    if (value === null || value === undefined) return '—';
    return `${value > 0 ? '+' : ''}${value.toFixed(digits)}%`;
}

export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
    return new Date(date + (date.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-US', opts);
}

export function isInflow(type: string) {
    return type === 'income' || type === 'transfer_in';
}
