import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { CreditCard, LayoutGrid, type LucideIcon, TrendingUp, Wrench } from 'lucide-react';

export const TABS: { title: string; href: string; match: string; icon: LucideIcon }[] = [
    { title: 'Overview', href: '/dashboard', match: '/dashboard', icon: LayoutGrid },
    { title: 'Wealth', href: '/wealth', match: '/wealth', icon: TrendingUp },
    { title: 'Cards', href: '/cards', match: '/cards', icon: CreditCard },
    { title: 'Tools', href: '/tools', match: '/tools', icon: Wrench },
];

function useActive() {
    const { url } = usePage();
    return (match: string) => url === match || url.startsWith(match + '?') || url.startsWith(match + '/');
}

/** Centered pill tabs (desktop / tablet). */
export function NavTabs({ className }: { className?: string }) {
    const isActive = useActive();

    return (
        <nav aria-label="Main" className={cn('bg-card flex items-center gap-1 rounded-full p-1', className)}>
            {TABS.map((tab) => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    prefetch
                    aria-current={isActive(tab.match) ? 'page' : undefined}
                    className={cn(
                        'rounded-full px-5 py-2 text-sm font-semibold transition-colors',
                        isActive(tab.match) ? 'bg-lime text-lime-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {tab.title}
                </Link>
            ))}
        </nav>
    );
}

/** Bottom tab bar on phones. */
export function MobileTabBar() {
    const isActive = useActive();

    return (
        <nav
            aria-label="Main"
            className="bg-card/95 border-border fixed inset-x-3 bottom-3 z-40 flex items-center justify-between rounded-full border p-1.5 shadow-lg backdrop-blur md:hidden"
        >
            {TABS.map((tab) => {
                const active = isActive(tab.match);
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        prefetch
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                            'flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold transition-colors',
                            active ? 'bg-lime text-lime-foreground' : 'text-muted-foreground',
                        )}
                    >
                        <tab.icon className="size-4" />
                        {tab.title}
                    </Link>
                );
            })}
        </nav>
    );
}
