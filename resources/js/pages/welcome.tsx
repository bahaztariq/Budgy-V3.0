import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Bell, HandCoins, PieChart, Repeat, Target, TrendingUp } from 'lucide-react';

const FEATURES = [
    { icon: PieChart, title: 'See where it goes', body: 'Spending by category with month-over-month insights like “Rent is up 8.4%”.' },
    { icon: Bell, title: 'Budgets that speak up', body: 'Set monthly limits and get alerts at 80% and 100% — in the app and by email.' },
    { icon: HandCoins, title: 'Send & request', body: 'Move money between Budgy users or ask a friend to pay you back in two taps.' },
    { icon: Repeat, title: 'Recurring, handled', body: 'Salary, rent and subscriptions are added automatically, with reminders 3 days ahead.' },
    { icon: Target, title: 'Goals with momentum', body: 'Create savings goals, add money as you go and watch the progress fill up.' },
    { icon: TrendingUp, title: 'Month-end forecast', body: 'Your daily run-rate projects how the month will end before it does.' },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Smart personal finance" />
            <div className="bg-background text-foreground min-h-screen">
                <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
                    <Link href={route('home')} aria-label="Budgy home">
                        <AppLogo />
                    </Link>
                    <nav className="flex items-center gap-2">
                        {auth.user ? (
                            <Button variant="forest" asChild>
                                <Link href={route('dashboard')}>
                                    Open dashboard <ArrowRight />
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href={route('login')}>Log in</Link>
                                </Button>
                                <Button variant="forest" asChild>
                                    <Link href={route('register')}>Get started</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
                    <section className="grid items-center gap-6 pt-6 lg:grid-cols-2 lg:gap-10 lg:pt-12">
                        <div>
                            <span className="bg-card inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold">
                                <span className="bg-lime size-2 rounded-full" /> Budgeting in MAD, USD & EUR
                            </span>
                            <h1 className="mt-5 text-5xl leading-[1.02] font-extrabold tracking-tight sm:text-6xl">
                                Your money,
                                <br />
                                in one <span className="bg-lime text-lime-foreground rounded-2xl px-3">calm</span> place.
                            </h1>
                            <p className="text-muted-foreground mt-5 max-w-md text-lg">
                                Budgy tracks income and spending, keeps budgets honest, and shows you where the month is heading.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button variant="forest" size="lg" asChild>
                                    <Link href={auth.user ? route('dashboard') : route('register')}>
                                        {auth.user ? 'Go to dashboard' : 'Create free account'} <ArrowRight />
                                    </Link>
                                </Button>
                                {!auth.user && (
                                    <Button variant="outline" size="lg" className="bg-card border-0" asChild>
                                        <Link href={route('login')}>I have an account</Link>
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="relative">
                            <div className="overflow-hidden rounded-[28px]">
                                <img
                                    src="/images/heroBanner.png"
                                    alt="Payment cards floating on a green background"
                                    className="aspect-[4/3] w-full object-cover"
                                />
                            </div>
                            <div className="bg-card absolute -bottom-6 left-4 w-64 rounded-[22px] p-4 shadow-xl sm:left-6">
                                <p className="text-muted-foreground text-xs font-medium">Active balance</p>
                                <p className="tabular text-3xl font-bold tracking-tight">43,989 DH</p>
                                <div className="mt-3 flex items-center justify-between">
                                    <span className="bg-lime/40 text-lime-foreground dark:text-lime rounded-full px-2 py-0.5 text-xs font-bold">
                                        +4,951 DH this month
                                    </span>
                                    <span className="bg-lime text-lime-foreground flex size-8 items-center justify-center rounded-full">
                                        <ArrowUpRight className="size-4" />
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Features">
                        {FEATURES.map((f, i) => (
                            <div key={f.title} className={i === 0 ? 'bg-lime text-lime-foreground rounded-[24px] p-6' : 'bg-card rounded-[24px] p-6'}>
                                <span
                                    className={
                                        i === 0
                                            ? 'bg-lime-foreground text-lime flex size-11 items-center justify-center rounded-full'
                                            : 'bg-muted flex size-11 items-center justify-center rounded-full'
                                    }
                                >
                                    <f.icon className="size-5" />
                                </span>
                                <h2 className="mt-5 text-lg font-bold">{f.title}</h2>
                                <p className={i === 0 ? 'text-lime-foreground/75 mt-1.5' : 'text-muted-foreground mt-1.5'}>{f.body}</p>
                            </div>
                        ))}
                    </section>

                    <section className="bg-forest text-forest-foreground mt-6 flex flex-col items-start justify-between gap-5 rounded-[24px] p-8 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-2xl font-bold">Try the demo account</h2>
                            <p className="mt-1 opacity-80">
                                Log in with <strong>demo@budgy.test</strong> / <strong>password</strong> after seeding the database.
                            </p>
                        </div>
                        <Button variant="lime" size="lg" asChild>
                            <Link href={route('login')}>
                                Log in <ArrowRight />
                            </Link>
                        </Button>
                    </section>
                </main>

                <footer className="text-muted-foreground mx-auto flex max-w-6xl items-center justify-between px-5 py-8 text-sm sm:px-8">
                    <AppLogo className="opacity-80 [&_span]:text-base" />
                    <span>© {new Date().getFullYear()} Budgy</span>
                </footer>
            </div>
        </>
    );
}
