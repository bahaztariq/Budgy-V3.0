<?php

namespace App\Policies;

use App\Enums\TransferStatus;
use App\Enums\TransferType;
use App\Models\Transfer;
use App\Models\User;

class TransferPolicy
{
    public function view(User $user, Transfer $transfer): bool
    {
        return in_array($user->id, [$transfer->from_user_id, $transfer->to_user_id], true);
    }

    /** Only the person asked to pay can accept/decline a pending request. */
    public function respond(User $user, Transfer $transfer): bool
    {
        return $transfer->to_user_id === $user->id
            && $transfer->type === TransferType::Request
            && $transfer->status === TransferStatus::Pending;
    }
}
