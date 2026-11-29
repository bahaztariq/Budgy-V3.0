import AppLogo from '@/components/app-logo';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-4 sm:p-10">
            <div className="w-full max-w-md">
                <div className="flex flex-col items-center gap-6">
                    <Link href={route('home')} aria-label="Budgy home">
                        <AppLogo />
                    </Link>
                    <div className="bg-card w-full rounded-[24px] p-6 sm:p-8">
                        <div className="mb-6 space-y-1.5 text-center">
                            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                            <p className="text-muted-foreground text-sm">{description}</p>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
