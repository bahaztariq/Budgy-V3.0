<?php

namespace App\Models;

use App\Enums\TransferStatus;
use App\Enums\TransferType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transfer extends Model
{
    use HasFactory;

    protected $fillable = ['from_user_id', 'to_user_id', 'amount', 'note', 'type', 'status', 'responded_at'];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'type' => TransferType::class,
            'status' => TransferStatus::class,
            'responded_at' => 'datetime',
        ];
    }

    public function fromUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'from_user_id');
    }

    public function toUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'to_user_id');
    }
}
