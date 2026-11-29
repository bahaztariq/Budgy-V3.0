import { cn } from '@/lib/utils';
import * as React from 'react';

/** The large rounded white card used across the dashboard. */
export function Panel({ className, ...props }: React.ComponentProps<'section'>) {
    return <section className={cn('bg-card text-card-foreground min-w-0 rounded-[24px] p-5 sm:p-6', className)} {...props} />;
}

export function PanelHeader({ title, children, className }: { title: React.ReactNode; children?: React.ReactNode; className?: string }) {
    return (
        <div className={cn('mb-4 flex items-center justify-between gap-3', className)}>
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            {children && <div className="flex items-center gap-2">{children}</div>}
        </div>
    );
}

export function Pill({ className, ...props }: React.ComponentProps<'span'>) {
    return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', className)} {...props} />;
}

export function EmptyState({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <span className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-full">
                <Icon className="size-5" />
            </span>
            <p className="font-semibold">{title}</p>
            {children && <div className="text-muted-foreground max-w-xs text-sm">{children}</div>}
        </div>
    );
}

export function PageTitle({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
    return (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                {description && <p className="text-muted-foreground mt-1">{description}</p>}
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </div>
    );
}
