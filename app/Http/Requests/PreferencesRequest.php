<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreferencesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'currency' => ['sometimes', Rule::in(array_keys(config('budgy.currencies')))],
            'monthly_income_target' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:999999999'],
        ];
    }
}
