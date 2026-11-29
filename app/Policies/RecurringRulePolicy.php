<?php

namespace App\Policies;

use App\Models\RecurringRule;
use App\Models\User;

class RecurringRulePolicy
{
    public function view(User $user, RecurringRule $model): bool
    {
        return $model->user_id === $user->id;
    }

    public function update(User $user, RecurringRule $model): bool
    {
        return $model->user_id === $user->id;
    }

    public function delete(User $user, RecurringRule $model): bool
    {
        return $model->user_id === $user->id;
    }
}
