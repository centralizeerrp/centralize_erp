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


Route::get('events', [EventController::class, 'index'])->name('event')->middleware('auth')->name('event.index');
Route::get('dashboard', [DashboardController::class, 'index'])->name('')->middleware('auth')->name('dashboard.index');






Route::post('create-event', [EventController::class, 'store'])->middleware('auth');

Route::get('get-regions', [RegionsController::class, 'getRegions'])->middleware('auth');
Route::get('get-provinces/{psgcCode}', [RegionsController::class, 'getProvinces'])->middleware(middleware: 'auth');
Route::get('get-municipalities/{psgcCode}', [RegionsController::class, 'getMunicipalities'])->middleware(middleware: 'auth');
Route::get('get-barangay/{psgcCode}', action: [RegionsController::class, 'getBarangays'])->middleware(middleware: 'auth');
Route::get('get-facilities/{psgcCode}', action: [RegionsController::class, 'getFacilities'])->middleware(middleware: 'auth');




require __DIR__ . '/settings.php';
