<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransferRequest;
use App\Models\Transfer;
use App\Services\TransferService;
use Illuminate\Http\RedirectResponse;

class TransferController extends Controller
{
    public function __construct(private TransferService $transfers) {}

    public function store(TransferRequest $request): RedirectResponse
    {
        $recipient = $request->recipientUser();
        $amount = (float) $request->validated('amount');
        $note = $request->validated('note');

        if ($request->validated('type') === 'send') {
            $this->transfers->send($request->user(), $recipient, $amount, $note);

            return back()->with('success', "Money sent to {$recipient->name}.");
        }

        $this->transfers->request($request->user(), $recipient, $amount, $note);

        return back()->with('success', "Request sent to {$recipient->name}.");
    }

    public function accept(Transfer $transfer): RedirectResponse
    {
        $this->authorize('respond', $transfer);

        $this->transfers->accept($transfer);

        return back()->with('success', 'Request paid.');
    }

    public function decline(Transfer $transfer): RedirectResponse
    {
        $this->authorize('respond', $transfer);

        $this->transfers->decline($transfer);

        return back()->with('success', 'Request declined.');
    }
}
