import { cn } from '@/lib/utils';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo({ className, showName = true }: { className?: string; showName?: boolean }) {
    return (
        <span className={cn('inline-flex items-center gap-1.5', className)}>
            <AppLogoIcon className="dark:text-lime size-7 text-[#6fd400]" />
            {showName && <span className="text-xl font-bold tracking-tight">Budgy</span>}
        </span>
    );
}
