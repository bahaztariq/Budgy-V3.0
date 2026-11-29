import { cn } from '@/lib/utils';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Briefcase,
    Bus,
    Car,
    Clapperboard,
    Coins,
    Gift,
    GraduationCap,
    HeartPulse,
    Home,
    Laptop,
    type LucideIcon,
    PiggyBank,
    Plane,
    Repeat,
    ShoppingBag,
    ShoppingCart,
    Smartphone,
    Tag,
    TrendingUp,
    Utensils,
    Wifi,
    Zap,
} from 'lucide-react';

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
    tag: Tag,
    home: Home,
    'shopping-cart': ShoppingCart,
    'shopping-bag': ShoppingBag,
    bus: Bus,
    car: Car,
    utensils: Utensils,
    zap: Zap,
    wifi: Wifi,
    'heart-pulse': HeartPulse,
    clapperboard: Clapperboard,
    'piggy-bank': PiggyBank,
    briefcase: Briefcase,
    laptop: Laptop,
    'trending-up': TrendingUp,
    coins: Coins,
    gift: Gift,
    plane: Plane,
    'graduation-cap': GraduationCap,
    smartphone: Smartphone,
    repeat: Repeat,
};

interface Props {
    icon?: string | null;
    color?: string | null;
    type?: string;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

/** Round tinted icon for a category (or a transfer direction when there is no category). */
export function CategoryIcon({ icon, color, type, className, size = 'md' }: Props) {
    const Icon = type === 'transfer_in' ? ArrowDownLeft : type === 'transfer_out' ? ArrowUpRight : (CATEGORY_ICONS[icon ?? 'tag'] ?? Tag);
    const tint = color ?? (type === 'transfer_in' ? '#2f8a24' : '#6b6f69');
    const dims = { sm: 'size-8 [&_svg]:size-3.5', md: 'size-10 [&_svg]:size-4', lg: 'size-12 [&_svg]:size-5' }[size];

    return (
        <span
            className={cn('inline-flex shrink-0 items-center justify-center rounded-full', dims, className)}
            style={{ backgroundColor: `${tint}26`, color: tint }}
        >
            <Icon />
        </span>
    );
}
