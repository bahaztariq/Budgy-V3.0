<?php

namespace App\Policies;

use App\Models\Card;
use App\Models\User;

class CardPolicy
{
    public function view(User $user, Card $model): bool
    {
        return $model->user_id === $user->id;
    }

    public function update(User $user, Card $model): bool
    {
        return $model->user_id === $user->id;
    }

    public function delete(User $user, Card $model): bool
    {
        return $model->user_id === $user->id;
    }
}
