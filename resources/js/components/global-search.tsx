import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

/** Searches transaction descriptions and lands on the Wealth history. */
export function GlobalSearch({ className }: { className?: string }) {
    const initial = typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('search') ?? '') : '';
    const [term, setTerm] = useState(initial);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('wealth'), term ? { search: term } : {});
    };

    return (
        <form onSubmit={submit} role="search" className={cn('bg-card flex h-11 items-center gap-2 rounded-full pr-4 pl-3', className)}>
            <Search className="text-muted-foreground size-4.5 shrink-0" />
            <input
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search transactions"
                aria-label="Search transactions"
                className="placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-sm outline-none"
            />
        </form>
    );
}
