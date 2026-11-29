import AppLogo from '@/components/app-logo';
import { GlobalSearch } from '@/components/global-search';
import { NavTabs } from '@/components/nav-tabs';
import { NotificationBell } from '@/components/notification-bell';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';

function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export function TopBar() {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();
    const firstName = auth.user.name.split(' ')[0];

    return (
        <header className="mx-auto flex w-full max-w-[1400px] items-center gap-3 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="rounded-full focus-visible:ring-2 focus-visible:outline-none" aria-label="Account menu">
                            <Avatar className="size-11">
                                <AvatarImage src={auth.user.avatar ?? undefined} alt={auth.user.name} className="object-cover" />
                                <AvatarFallback className="bg-lime text-lime-foreground font-semibold">{getInitials(auth.user.name)}</AvatarFallback>
                            </Avatar>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-60 rounded-xl" align="start">
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
                <div className="min-w-0 leading-tight">
                    <p className="text-muted-foreground hidden text-xs sm:block">{greeting()}</p>
                    <p className="truncate text-lg font-bold tracking-tight">Hello, {firstName}</p>
                </div>
            </div>

            <NavTabs className="hidden md:flex" />

            <div className="flex flex-1 items-center justify-end gap-2">
                <GlobalSearch className="hidden w-56 xl:flex" />
                <Link
                    href={route('wealth')}
                    className="bg-card hover:bg-accent flex size-11 items-center justify-center rounded-full xl:hidden"
                    aria-label="Search transactions"
                >
                    <Search className="size-5" />
                </Link>
                <NotificationBell />
                <Link href={route('dashboard')} className="hidden lg:block" aria-label="Budgy home">
                    <AppLogo showName={false} className="ml-1" />
                </Link>
            </div>
        </header>
    );
}
