<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\GoalFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Goal extends Model
{
    /** @use HasFactory<GoalFactory> */
    use HasFactory;

    protected $fillable = ['name', 'target_amount', 'saved_amount', 'deadline', 'color'];

    protected function casts(): array
    {
        return [
            'target_amount' => 'decimal:2',
            'saved_amount' => 'decimal:2',
            'deadline' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function contributions(): HasMany
    {
        return $this->hasMany(GoalContribution::class);
    }

    public function contribute(float $amount, ?CarbonInterface $date = null): GoalContribution
    {
        $contribution = $this->contributions()->create([
            'amount' => $amount,
            'date' => ($date ?? now())->toDateString(),
        ]);
        $this->increment('saved_amount', $amount);

        return $contribution;
    }
}
