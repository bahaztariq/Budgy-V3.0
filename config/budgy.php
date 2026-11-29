<?php

return [
    /*
    | All amounts are stored in the base currency. Other currencies are
    | display conversions using the static rates below (1 base = rate).
    */
    'base_currency' => 'MAD',

    'currencies' => [
        'MAD' => ['rate' => 1.0, 'symbol' => 'DH', 'locale' => 'fr-MA'],
        'USD' => ['rate' => 0.10, 'symbol' => '$', 'locale' => 'en-US'],
        'EUR' => ['rate' => 0.092, 'symbol' => '€', 'locale' => 'fr-FR'],
    ],

    // Budget alert thresholds (percent of a category's monthly limit).
    'budget_thresholds' => [80, 100],

    // Days ahead to remind users about upcoming subscription payments.
    'subscription_reminder_days' => 3,
];
