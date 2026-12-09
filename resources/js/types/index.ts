import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export type CurrencyCode = 'MAD' | 'USD' | 'EUR';

export interface CurrencyInfo {
    rate: number;
    symbol: string;
    locale: string;
}

export interface AppNotification {
    id: string;
    kind: 'budget' | 'request' | 'transfer' | 'subscription' | 'info';
    title: string;
    body: string;
    url: string | null;
    read: boolean;
    created_at: string;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    currencies: Record<CurrencyCode, CurrencyInfo>;
    baseCurrency: CurrencyCode;
    notifications: { unread: number; items: AppNotification[] } | null;
    flash: { success: string | null; error: string | null };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string | null;
    currency: CurrencyCode;
    account_number: string;
    monthly_income_target: string | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export type TransactionType = 'income' | 'expense' | 'transfer_in' | 'transfer_out';
export type IncomeSource = 'salary' | 'freelance' | 'investment' | 'other';

export interface Category {
    id: number;
    name: string;
    type: 'income' | 'expense';
    icon: string;
    color: string;
    monthly_limit?: string | null;
    spent?: number;
    transactions_count?: number;
}

export interface Card {
    id: number;
    name: string;
    brand: 'visa' | 'mastercard' | 'cash' | 'other';
    last4: string | null;
    balance?: string;
    is_default: boolean;
    color?: string;
}

export interface Transaction {
    id: number;
    type: TransactionType;
    amount: string;
    description: string;
    date: string;
    source: IncomeSource | null;
    category_id: number | null;
    card_id: number | null;
    transfer_id: number | null;
    recurring_rule_id: number | null;
    receipt_url: string | null;
    category?: Pick<Category, 'id' | 'name' | 'icon' | 'color'> | null;
    card?: Pick<Card, 'id' | 'name' | 'last4' | 'brand'> | null;
}

export interface Goal {
    id: number;
    name: string;
    target_amount: string;
    saved_amount: string;
    deadline: string | null;
    color: string;
}

export interface Transfer {
    id: number;
    amount: string;
    note: string | null;
    type: 'send' | 'request';
    status: 'pending' | 'accepted' | 'declined' | 'completed';
    created_at: string;
    from_user?: { id: number; name: string; avatar: string | null };
}

export interface RecurringRule {
    id: number;
    type: 'income' | 'expense';
    amount: string;
    description: string;
    source: IncomeSource | null;
    frequency: 'monthly' | 'weekly';
    next_run_at: string;
    is_subscription: boolean;
    is_active: boolean;
    category_id: number | null;
    card_id: number | null;
    category?: Pick<Category, 'id' | 'name' | 'icon' | 'color'> | null;
    card?: Pick<Card, 'id' | 'name' | 'last4'> | null;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}
