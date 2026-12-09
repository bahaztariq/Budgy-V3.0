<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class TransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['send', 'request'])],
            'recipient' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999999'],
            'note' => ['nullable', 'string', 'max:120'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->has('recipient')) {
                    return;
                }
                $recipient = $this->recipientUser();
                if (! $recipient) {
                    $validator->errors()->add('recipient', 'No Budgy user matches that email or account number.');
                } elseif ($recipient->is($this->user())) {
                    $validator->errors()->add('recipient', 'You cannot send money to yourself.');
                }
            },
        ];
    }

    public function recipientUser(): ?User
    {
        $value = str_replace(' ', '', trim((string) $this->input('recipient')));

        return User::query()
            ->where('email', $value)
            ->orWhere('account_number', $value)
            ->first();
    }
}
