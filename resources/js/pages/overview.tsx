import { BalanceCard, type Forecast } from '@/components/overview/balance-card';
import { EarningCard, type Earning } from '@/components/overview/earning-card';
import { SavingsCard, type Savings } from '@/components/overview/savings-card';
import { SpendingCard, type Spending } from '@/components/overview/spending-card';
import { TransactionsCard } from '@/components/overview/transactions-card';
import AppLayout from '@/layouts/app-layout';
import { type Transaction, type Transfer } from '@/types';
import { Head } from '@inertiajs/react';

interface Props {
    balance: { amount: number; net_this_month: number };
    savings: Savings;
    spending: Spending;
    earning: Earning;
    forecast: Forecast;
    transactions: Transaction[];
    pendingRequests: Transfer[];
}

export default function Overview({ balance, savings, spending, earning, forecast, transactions, pendingRequests }: Props) {
    return (
        <AppLayout>
            <Head title="Overview" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
                <BalanceCard balance={balance.amount} netThisMonth={balance.net_this_month} forecast={forecast} />
                <SavingsCard savings={savings} />
                <SpendingCard spending={spending} />
                <EarningCard earning={earning} />
                <TransactionsCard transactions={transactions} pending={pendingRequests} />
            </div>
        </AppLayout>
    );
}
