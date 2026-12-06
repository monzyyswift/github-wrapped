<?php

use App\Http\Controllers\WrappedController;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/health', static function (): JsonResponse {
    try {
        DB::connection()->getPdo();

        return response()->json([
            'status' => 'ok',
            'database' => 'ok',
        ]);
    } catch (\Throwable) {
        return response()->json([
            'status' => 'error',
            'database' => 'unavailable',
        ], 503);
    }
})->name('health');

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
