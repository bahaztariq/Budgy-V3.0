<?php

namespace App\Services;

use InvalidArgumentException;

class CurrencyService
{
    public function base(): string
    {
        return config('budgy.base_currency');
    }

    /** @return list<string> */
    public function codes(): array
    {
        return array_keys(config('budgy.currencies'));
    }

    public function rate(string $code): float
    {
        $currency = config("budgy.currencies.{$code}");
        if (! $currency) {
            throw new InvalidArgumentException("Unsupported currency [{$code}].");
        }

        return (float) $currency['rate'];
    }

    /** Convert an amount between two supported currencies. */
    public function convert(float $amount, string $to, ?string $from = null): float
    {
        $from ??= $this->base();
        $inBase = $amount / $this->rate($from);

        return round($inBase * $this->rate($to), 2);
    }

    public function format(float $amount, ?string $code = null): string
    {
        $code ??= $this->base();
        $symbol = config("budgy.currencies.{$code}.symbol");

        return number_format($this->convert($amount, $code), 2).' '.$symbol;
    }

    /** @return array<string, array{rate: float, symbol: string, locale: string}> */
    public function table(): array
    {
        return config('budgy.currencies');
    }
}
