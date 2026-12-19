<?php

use App\Http\Controllers\CinemaController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CinemaController::class, 'index'])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $user = request()->user();
        $items = \App\Models\WatchItem::where('user_id', $user->id)
            ->latest('updated_at')->orderByDesc('id')
            ->get(['id', 'film', 'status', 'rating', 'review']);

        return \Inertia\Inertia::render('welcome', [
            'dashboardName' => $user->name,
            'items' => $items,
        ]);
    })->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::get('/watchlist', [CinemaController::class, 'index'])->name('cinema.list');
    Route::post('/watchlist', [CinemaController::class, 'store'])->name('cinema.store');
    Route::put('/watchlist/{item}', [CinemaController::class, 'update'])->name('cinema.update');
    Route::delete('/watchlist/{item}', [CinemaController::class, 'destroy'])->name('cinema.destroy');
});

require __DIR__.'/settings.php';
