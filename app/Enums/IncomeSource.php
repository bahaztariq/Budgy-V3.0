<?php

namespace App\Enums;

enum IncomeSource: string
{
    case Salary = 'salary';
    case Freelance = 'freelance';
    case Investment = 'investment';
    case Other = 'other';

    public function label(): string
    {
        return ucfirst($this->value);
    }
}
