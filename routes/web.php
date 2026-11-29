<?php

use App\Http\Controllers\CardController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\GoalController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OverviewController;
use App\Http\Controllers\PreferenceController;
use App\Http\Controllers\RecurringRuleController;
use App\Http\Controllers\ToolsController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\TransferController;
use App\Http\Controllers\WealthController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', OverviewController::class)->name('dashboard');
    Route::get('wealth', WealthController::class)->name('wealth');
    Route::get('cards', [CardController::class, 'index'])->name('cards');
    Route::get('tools', ToolsController::class)->name('tools');

    Route::get('transactions/export', [TransactionController::class, 'export'])->name('transactions.export');
    Route::resource('transactions', TransactionController::class)->only(['store', 'update', 'destroy']);

    Route::post('goals/{goal}/contribute', [GoalController::class, 'contribute'])->name('goals.contribute');
    Route::resource('goals', GoalController::class)->only(['store', 'update', 'destroy']);

    Route::post('cards/{card}/default', [CardController::class, 'makeDefault'])->name('cards.default');
    Route::resource('cards', CardController::class)->only(['store', 'update', 'destroy']);

    Route::resource('categories', CategoryController::class)->only(['store', 'update', 'destroy']);
    Route::resource('recurring-rules', RecurringRuleController::class)
        ->only(['store', 'update', 'destroy'])
        ->parameters(['recurring-rules' => 'recurringRule']);

    Route::post('transfers', [TransferController::class, 'store'])->name('transfers.store');
    Route::post('transfers/{transfer}/accept', [TransferController::class, 'accept'])->name('transfers.accept');
    Route::post('transfers/{transfer}/decline', [TransferController::class, 'decline'])->name('transfers.decline');

    Route::post('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
    Route::post('notifications/{id}/read', [NotificationController::class, 'read'])->name('notifications.read');

    Route::patch('preferences', [PreferenceController::class, 'update'])->name('preferences.update');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
