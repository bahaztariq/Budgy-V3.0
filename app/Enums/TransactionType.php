<?php

namespace App\Enums;

enum TransactionType: string
{
    case Income = 'income';
    case Expense = 'expense';
    case TransferIn = 'transfer_in';
    case TransferOut = 'transfer_out';

    /** +1 for money coming in, -1 for money going out. */
    public function sign(): int
    {
        return match ($this) {
            self::Income, self::TransferIn => 1,
            self::Expense, self::TransferOut => -1,
        };
    }

    public static function inflows(): array
    {
        return [self::Income->value, self::TransferIn->value];
    }
}
