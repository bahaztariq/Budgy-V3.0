<?php

namespace App\Policies;

use App\Models\Goal;
use App\Models\User;

class GoalPolicy
{
    public function view(User $user, Goal $model): bool
    {
        return $model->user_id === $user->id;
    }

    public function update(User $user, Goal $model): bool
    {
        return $model->user_id === $user->id;
    }

    public function delete(User $user, Goal $model): bool
    {
        return $model->user_id === $user->id;
    }
}
