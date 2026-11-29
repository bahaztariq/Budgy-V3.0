<?php

namespace App\Http\Requests;

use App\Enums\Frequency;
use App\Enums\IncomeSource;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecurringRuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'type' => ['required', Rule::in(['income', 'expense'])],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999999'],
            'description' => ['required', 'string', 'max:255'],
            'source' => ['nullable', 'required_if:type,income', Rule::enum(IncomeSource::class)],
            'frequency' => ['required', Rule::enum(Frequency::class)],
            'next_run_at' => ['required', 'date'],
            'is_subscription' => ['boolean'],
            'is_active' => ['boolean'],
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('user_id', $userId)->where('type', $this->input('type'))],
            'card_id' => ['nullable', Rule::exists('cards', 'id')->where('user_id', $userId)],
        ];
    }
}
