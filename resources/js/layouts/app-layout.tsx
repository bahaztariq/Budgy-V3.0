import { FlashToaster } from '@/components/flash-toaster';
import { MobileTabBar } from '@/components/nav-tabs';
import { TopBar } from '@/components/top-bar';
import { type BreadcrumbItem } from '@/types';

interface AppLayoutProps {
    children: React.ReactNode;
    /** Kept for the starter-kit settings pages; the top bar does not show breadcrumbs. */
    breadcrumbs?: BreadcrumbItem[];
}

export default function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="bg-background min-h-screen pb-28 md:pb-10">
            <TopBar />
            <main className="mx-auto w-full max-w-[1400px] px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7">{children}</main>
            <MobileTabBar />
            <FlashToaster />
        </div>
    );
}
