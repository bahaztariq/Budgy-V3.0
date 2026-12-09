<?php

namespace App\Policies;

use App\Models\Transaction;
use App\Models\User;

class TransactionPolicy
{
    public function view(User $user, Transaction $model): bool
    {
        return $model->user_id === $user->id;
    }

    /** Transfers are settled between two users, so they cannot be edited. */
    public function update(User $user, Transaction $model): bool
    {
        return $model->user_id === $user->id && $model->transfer_id === null;
    }

    public function delete(User $user, Transaction $model): bool
    {
        return $model->user_id === $user->id && $model->transfer_id === null;
    }
}
