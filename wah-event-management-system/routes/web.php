<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\EventController;
use App\Http\Controllers\EventParticipantController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\QRScannerController;

use App\Http\Controllers\ProfileController;

Route::get('/', function () {
    return view('auth.login');
});

// NAV BAR LINKS
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return view('dashboard');
    })->name('dashboard');

    Route::get('/admin', function () {
        return view('admin.index');
    })->name('admin.index');

    Route::get('/attendance', function () {
        return view('attendance.index');
    })->name('attendance.index');

    Route::get('/attendance/{eventCode}', [AttendanceController::class, 'view'])
    ->name('attendance.view');

    Route::get('/events', [EventController::class, 'index'])
    ->name('events.index');

    Route::get('/certificates', function () {
        return view('certificates.index');
    })->name('certificates.index');

    Route::get('/scan-qr', function () {
        return view('qr.scan-qr');
    })->name('scan-qr');

    Route::get('/about', function () {
        return view('about');
    })->name('about');
});



Route::post('/scan-qr-code', [QRScannerController::class, 'scan'])->name('scan-qr-code');

//  USER CRUD
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});


//  Participant CRUD
Route::put('/participants/{id}', [ParticipantController::class, 'update'])->name('participants.update');
Route::delete('/participants/{id}', [ParticipantController::class, 'destroy'])->name('participants.destroy');
Route::delete('/event-participant/{event_id}/{participant_id}', [EventParticipantController::class, 'destroy'])->name('event-participant.destroy');

// EVENTS CRUD


Route::get('/events/create', [EventController::class, 'create'])->name('events.create');    //------------------- (view)
Route::post('/events', [EventController::class, 'store'])->name('events.store');            // Create Event
Route::get('/events/{id}/edit', [EventController::class, 'edit'])->name('events.edit');     //------------------- (view)
Route::put('/events/{id}', [EventController::class, 'update'])->name('events.update');      // Edit/Update specific Event
Route::delete('/events/{id}', [EventController::class, 'destroy'])->name('events.destroy'); // Delete/Destroy specific Event



use App\Http\Controllers\EventRegistrationFormController;

// EventRegistrationFormController routes
Route::get('/registration-form/{eventCode}', [EventRegistrationFormController::class, 'showRegistrationForm'])->name('events.registration-form');
Route::post('/registration-form/{eventCode}', [EventRegistrationFormController::class, 'create'])->name('events.create-participant'); // Corrected to POST
Route::post('/register/{eventCode}', [EventRegistrationFormController::class, 'register'])->name('events.register');

// Participant QR after Event Registration
Route::get('/participant-qr/{attendanceCode}', [EventRegistrationFormController::class, 'showParticipantQRView'])->name('qr.participant-qr');



Route::put('/attendance/update/{event_participants_id}/{date_on}', [AttendanceController::class, 'update'])->name('attendance.update');










require __DIR__.'/auth.php';
