import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { type AppNotification, type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { ArrowDownLeft, Bell, CalendarClock, HandCoins, PieChart } from 'lucide-react';

const ICONS: Record<AppNotification['kind'], React.ElementType> = {
    budget: PieChart,
    request: HandCoins,
    transfer: ArrowDownLeft,
    subscription: CalendarClock,
    info: Bell,
};

function timeAgo(iso: string) {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

export function NotificationBell() {
    const { notifications } = usePage<SharedData>().props;
    const unread = notifications?.unread ?? 0;
    const items = notifications?.items ?? [];

    const open = (n: AppNotification) => {
        router.post(
            route('notifications.read', n.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => n.url && router.visit(n.url),
            },
        );
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    className="bg-card hover:bg-accent relative flex size-11 items-center justify-center rounded-full transition-colors"
                    aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
                >
                    <Bell className="size-5" />
                    {unread > 0 && (
                        <span className="bg-forest text-forest-foreground absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full px-1 text-[11px] leading-5 font-bold">
                            {unread > 9 ? '9+' : unread}
                        </span>
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-2xl p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="font-semibold">Notifications</p>
                    {unread > 0 && (
                        <button
                            className="text-muted-foreground hover:text-foreground text-xs font-semibold"
                            onClick={() => router.post(route('notifications.read-all'), {}, { preserveScroll: true })}
                        >
                            Mark all read
                        </button>
                    )}
                </div>
                <div className="max-h-96 overflow-y-auto p-1.5">
                    {items.length === 0 && <p className="text-muted-foreground px-3 py-8 text-center text-sm">You're all caught up.</p>}
                    {items.map((n) => {
                        const Icon = ICONS[n.kind] ?? Bell;
                        return (
                            <button
                                key={n.id}
                                onClick={() => open(n)}
                                className={cn('hover:bg-accent flex w-full gap-3 rounded-xl px-2.5 py-2.5 text-left', !n.read && 'bg-lime/15')}
                            >
                                <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-full">
                                    <Icon className="size-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="flex items-start justify-between gap-2">
                                        <span className="text-sm leading-snug font-semibold">{n.title}</span>
                                        {!n.read && <span className="bg-forest mt-1.5 size-2 shrink-0 rounded-full" />}
                                    </span>
                                    <span className="text-muted-foreground block text-xs leading-snug">{n.body}</span>
                                    <span className="text-muted-foreground/80 mt-1 block text-[11px]">{timeAgo(n.created_at)}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
