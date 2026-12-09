<?php

namespace App\Models;

use App\Enums\Frequency;
use App\Enums\IncomeSource;
use App\Enums\TransactionType;
use Database\Factories\RecurringRuleFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RecurringRule extends Model
{
    /** @use HasFactory<RecurringRuleFactory> */
    use HasFactory;

    protected $fillable = [
        'card_id', 'category_id', 'type', 'amount', 'description', 'source',
        'frequency', 'next_run_at', 'is_subscription', 'is_active', 'reminded_for',
    ];

    protected function casts(): array
    {
        return [
            'type' => TransactionType::class,
            'source' => IncomeSource::class,
            'frequency' => Frequency::class,
            'amount' => 'decimal:2',
            'next_run_at' => 'date:Y-m-d',
            'reminded_for' => 'date:Y-m-d',
            'is_subscription' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function card(): BelongsTo
    {
        return $this->belongsTo(Card::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
}
