<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\RegionsController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');


Route::get('events', [EventController::class, 'index'])->name('event')->middleware('auth');
Route::get('dashboard', [DashboardController::class, 'index'])->name('')->middleware('auth');
Route::get('get-regions', [RegionsController::class, 'getRegions']);


require __DIR__ . '/settings.php';
