<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ReportsController;

Route::get('/reports/stocks', [ReportsController::class, 'stocks'])->name('reports.stocks');
