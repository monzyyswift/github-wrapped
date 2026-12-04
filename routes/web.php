<?php

use App\Http\Controllers\WrappedController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [WrappedController::class, 'index'])->name('home');
Route::post('/generate', [WrappedController::class, 'generate'])->name('wrapped.generate');
Route::get('/u/{username}', [WrappedController::class, 'show'])->name('wrapped.show');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
