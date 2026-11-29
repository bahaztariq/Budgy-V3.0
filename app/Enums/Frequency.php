<?php

namespace App\Enums;

use Carbon\CarbonInterface;

enum Frequency: string
{
    case Monthly = 'monthly';
    case Weekly = 'weekly';

    public function advance(CarbonInterface $date): CarbonInterface
    {
        return match ($this) {
            self::Monthly => $date->copy()->addMonthNoOverflow(),
            self::Weekly => $date->copy()->addWeek(),
        };
    }
}
