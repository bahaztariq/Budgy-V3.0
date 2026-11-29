<?php

namespace App\Http\Requests;

use App\Enums\IncomeSource;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // ownership is enforced by TransactionPolicy in the controller
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'type' => ['required', Rule::in(['income', 'expense'])],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999999'],
            'description' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date'],
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('user_id', $userId)->where('type', $this->input('type'))],
            'card_id' => ['nullable', Rule::exists('cards', 'id')->where('user_id', $userId)],
            'source' => ['nullable', 'required_if:type,income', Rule::enum(IncomeSource::class)],
            'receipt' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:4096'],
            'remove_receipt' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return ['category_id.exists' => 'Pick one of your own categories that matches the transaction type.'];
    }
}
