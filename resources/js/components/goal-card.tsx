import { formatDate, useMoney } from '@/lib/money';
import { type Goal } from '@/types';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

export function GoalCard({
    goal,
    onContribute,
    onEdit,
    onDelete,
}: {
    goal: Goal;
    onContribute: () => void;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const { format } = useMoney();
    const saved = Number(goal.saved_amount);
    const target = Number(goal.target_amount);
    const pct = Math.min(100, (saved / target) * 100);
    const done = saved >= target;

    return (
        <div className="bg-surface flex flex-col gap-4 rounded-[20px] p-5">
            <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: goal.color }} />
                    <p className="truncate font-semibold">{goal.name}</p>
                </div>
                <div className="-mt-1 -mr-1 flex">
                    <Button variant="ghost" size="icon" className="size-8" onClick={onEdit} aria-label={`Edit ${goal.name}`}>
                        <Pencil className="size-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8" onClick={onDelete} aria-label={`Delete ${goal.name}`}>
                        <Trash2 className="size-3.5" />
                    </Button>
                </div>
            </div>
            <div>
                <p className="tabular text-2xl font-bold">{format(saved, { compact: true })}</p>
                <p className="text-muted-foreground text-sm">of {format(target, { compact: true })}</p>
            </div>
            <div>
                <div
                    className="bg-card h-2.5 overflow-hidden rounded-full"
                    role="progressbar"
                    aria-valuenow={Math.round(pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: goal.color }} />
                </div>
                <div className="text-muted-foreground mt-2 flex items-center justify-between text-xs font-medium">
                    <span>{done ? 'Goal reached 🎉' : `${pct.toFixed(0)}% saved`}</span>
                    {goal.deadline && (
                        <span className="flex items-center gap-1">
                            <CalendarDays className="size-3.5" /> {formatDate(goal.deadline, { month: 'short', year: 'numeric' })}
                        </span>
                    )}
                </div>
            </div>
            <Button variant="forest" size="sm" onClick={onContribute} className="mt-auto">
                <Plus /> Add money
            </Button>
        </div>
    );
}
