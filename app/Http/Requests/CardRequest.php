<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:60'],
            'brand' => ['required', Rule::in(['visa', 'mastercard', 'cash', 'other'])],
            'last4' => ['nullable', 'digits:4'],
            'color' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'is_default' => ['sometimes', 'boolean'],
            'opening_balance' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
        ];
    }
}
