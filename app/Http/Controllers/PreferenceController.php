<?php

namespace App\Http\Controllers;

use App\Http\Requests\PreferencesRequest;
use Illuminate\Http\RedirectResponse;

class PreferenceController extends Controller
{
    public function update(PreferencesRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return back();
    }
}
