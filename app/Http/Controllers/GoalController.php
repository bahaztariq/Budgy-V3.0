<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContributeGoalRequest;
use App\Http\Requests\GoalRequest;
use App\Models\Goal;
use Illuminate\Http\RedirectResponse;

class GoalController extends Controller
{
    public function store(GoalRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $initial = (float) ($data['saved_amount'] ?? 0);
        unset($data['saved_amount']);

        $goal = $request->user()->goals()->create($data);
        if ($initial > 0) {
            $goal->contribute($initial);
        }

        return back()->with('success', 'Goal created.');
    }

    public function update(GoalRequest $request, Goal $goal): RedirectResponse
    {
        $this->authorize('update', $goal);

        $goal->update($request->safe()->except('saved_amount'));

        return back()->with('success', 'Goal updated.');
    }

    public function contribute(ContributeGoalRequest $request, Goal $goal): RedirectResponse
    {
        $goal->contribute((float) $request->validated('amount'));

        return back()->with('success', 'Money added to '.$goal->name.'.');
    }

    public function destroy(Goal $goal): RedirectResponse
    {
        $this->authorize('delete', $goal);

        $goal->delete();

        return back()->with('success', 'Goal deleted.');
    }
}
