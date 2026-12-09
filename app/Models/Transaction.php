<?php

namespace App\Models;

use App\Enums\IncomeSource;
use App\Enums\TransactionType;
use App\Observers\TransactionObserver;
use Carbon\CarbonInterface;
use Database\Factories\TransactionFactory;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

#[ObservedBy(TransactionObserver::class)]
class Transaction extends Model
{
    /** @use HasFactory<TransactionFactory> */
    use HasFactory;

    protected $fillable = [
        'card_id', 'category_id', 'recurring_rule_id', 'transfer_id',
        'type', 'amount', 'description', 'date', 'source', 'receipt_path',
    ];

    protected $appends = ['receipt_url'];

    protected function casts(): array
    {
        return [
            'type' => TransactionType::class,
            'source' => IncomeSource::class,
            'amount' => 'decimal:2',
            'date' => 'date:Y-m-d',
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

    public function recurringRule(): BelongsTo
    {
        return $this->belongsTo(RecurringRule::class);
    }

    public function transfer(): BelongsTo
    {
        return $this->belongsTo(Transfer::class);
    }

    public function signedAmount(): float
    {
        return $this->type->sign() * (float) $this->amount;
    }

    public function getReceiptUrlAttribute(): ?string
    {
        return $this->receipt_path ? Storage::disk('public')->url($this->receipt_path) : null;
    }

    public function scopeInMonth(Builder $query, CarbonInterface $month): Builder
    {
        return $query->whereBetween($query->qualifyColumn('date'), [
            $month->copy()->startOfMonth()->toDateString(),
            $month->copy()->endOfMonth()->toDateString(),
        ]);
    }

    /**
     * Apply the Wealth page / export filters.
     *
     * @param  array<string, mixed>  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['type'] ?? null, fn ($q, $type) => $q->where('type', $type))
            ->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->when($filters['card_id'] ?? null, fn ($q, $id) => $q->where('card_id', $id))
            ->when($filters['from'] ?? null, fn ($q, $from) => $q->whereDate('date', '>=', $from))
            ->when($filters['to'] ?? null, fn ($q, $to) => $q->whereDate('date', '<=', $to))
            ->when($filters['search'] ?? null, fn ($q, $term) => $q->where('description', 'like', '%'.$term.'%'));
    }

    public function scopeOfType(Builder $query, TransactionType ...$types): Builder
    {
        return $query->whereIn($query->qualifyColumn('type'), array_map(fn ($t) => $t->value, $types));
    }
}
