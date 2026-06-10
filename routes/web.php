<?php
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\BuildSessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\IngestionController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\UseCaseController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn() => Inertia::render('Welcome'))->name('home');

Route::get('/ingest', [IngestionController::class, 'create'])->name('ingest.create');
Route::post('/ingest', [IngestionController::class, 'store'])->name('ingest.store')->middleware('throttle:10,1');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::post('/projects', [ProjectController::class, 'store'])->name('projects.store');
    Route::get('/projects/{slug}', [ProjectController::class, 'show'])->name('projects.show');
    Route::put('/projects/{slug}', [ProjectController::class, 'update'])->name('projects.update');
    Route::delete('/projects/{slug}', [ProjectController::class, 'destroy'])->name('projects.destroy');

    Route::get('/projects/{slug}/use-cases', [UseCaseController::class, 'index'])->name('use-cases.index');
    Route::post('/projects/{slug}/use-cases', [UseCaseController::class, 'store'])->name('use-cases.store');
    Route::put('/projects/{slug}/use-cases/{id}', [UseCaseController::class, 'update'])->name('use-cases.update');
    Route::delete('/projects/{slug}/use-cases/{id}', [UseCaseController::class, 'destroy'])->name('use-cases.destroy');
    Route::post('/projects/{slug}/use-cases/{id}/expand-ai', [UseCaseController::class, 'expandAi'])->name('use-cases.expand-ai');

    Route::get('/projects/{slug}/sessions', [BuildSessionController::class, 'index'])->name('sessions.index');
    Route::post('/projects/{slug}/sessions', [BuildSessionController::class, 'store'])->name('sessions.store');
    Route::get('/projects/{slug}/sessions/{id}', [BuildSessionController::class, 'show'])->name('sessions.show');
    Route::put('/projects/{slug}/sessions/{id}', [BuildSessionController::class, 'update'])->name('sessions.update');
    Route::post('/projects/{slug}/sessions/{id}/complete', [BuildSessionController::class, 'complete'])->name('sessions.complete');

    Route::get('/projects/{slug}/analytics', [AnalyticsController::class, 'show'])->name('analytics.show');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// API routes
Route::middleware('auth')->group(function () {
    Route::get('/api/projects/{slug}/time-savings-summary', [ProjectController::class, 'timeSavingsSummary']);
    Route::put('/api/use-cases/sort-order', [UseCaseController::class, 'updateSortOrder']);
});

require __DIR__.'/auth.php';
