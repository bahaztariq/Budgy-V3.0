import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Toast {
    id: number;
    kind: 'success' | 'error';
    message: string;
}

/** Shows the session flash messages the controllers set after each action. */
export function FlashToaster() {
    const { flash } = usePage<SharedData>().props;
    const [toasts, setToasts] = useState<Toast[]>([]);

    useEffect(() => {
        const push = (f: SharedData['flash']) => {
            const next: Toast[] = [];
            if (f?.success) next.push({ id: Date.now(), kind: 'success', message: f.success });
            if (f?.error) next.push({ id: Date.now() + 1, kind: 'error', message: f.error });
            if (next.length) setToasts((t) => [...t, ...next]);
        };
        push(flash);
        return router.on('success', (event) => push((event.detail.page.props as unknown as SharedData).flash));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!toasts.length) return;
        const timer = setTimeout(() => setToasts((t) => t.slice(1)), 3500);
        return () => clearTimeout(timer);
    }, [toasts]);

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={cn(
                        'animate-in fade-in slide-in-from-bottom-2 pointer-events-auto flex items-center gap-3 rounded-full py-2.5 pr-2.5 pl-4 text-sm font-medium shadow-lg',
                        t.kind === 'success' ? 'bg-forest text-forest-foreground' : 'bg-destructive text-white',
                    )}
                >
                    {t.kind === 'success' ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
                    {t.message}
                    <button
                        onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}
                        className="rounded-full p-1 opacity-70 hover:opacity-100"
                        aria-label="Dismiss"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            ))}
        </div>
    );
}
