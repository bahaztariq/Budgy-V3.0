<?php

namespace App\Http\Controllers;

use App\Http\Requests\RecurringRuleRequest;
use App\Models\RecurringRule;
use Illuminate\Http\RedirectResponse;

class RecurringRuleController extends Controller
{
    public function store(RecurringRuleRequest $request): RedirectResponse
    {
        $request->user()->recurringRules()->create($this->payload($request));

        return back()->with('success', 'Recurring transaction scheduled.');
    }

    public function update(RecurringRuleRequest $request, RecurringRule $recurringRule): RedirectResponse
    {
        $this->authorize('update', $recurringRule);

        $recurringRule->update($this->payload($request));

        return back()->with('success', 'Recurring transaction updated.');
    }

    public function destroy(RecurringRule $recurringRule): RedirectResponse
    {
        $this->authorize('delete', $recurringRule);

        $recurringRule->delete();

        return back()->with('success', 'Recurring transaction removed.');
    }

    /** @return array<string, mixed> */
    private function payload(RecurringRuleRequest $request): array
    {
        $data = $request->validated();
        if ($data['type'] !== 'income') {
            $data['source'] = null;
        }

        return $data;
    }
}
