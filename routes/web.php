<?php

use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\CertificatesController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\EventParticipantController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\QrScannerController;
use App\Http\Controllers\RegionsController;
use App\Http\Controllers\RegisterController;
use App\Http\Controllers\UsersController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;




// Event
Route::get('events', [EventController::class, 'index'])->name('event')->middleware('auth')->name('event.index');
Route::post('create-event', [EventController::class, 'store'])->middleware('auth');

//Users
Route::get('users', [UsersController::class, 'index'])->middleware('auth')->name('users.index');


// Register
Route::post('register/{event}', [RegisterController::class, 'store'])->middleware('auth')->name('register-event.store');
Route::get('user-register/{eventId}', [RegisterController::class, 'show'])->middleware('auth')->name('user-register-event.show');
Route::put('user-update/{participant}', action: [RegisterController::class, 'update'])->middleware('auth')->name('update-user.update');

//Attendance
Route::get('attendance/{eventId}', [AttendanceController::class, 'show'])->name('attendance.show')->middleware('auth');
Route::get('/', [DashboardController::class, 'index'])->middleware('auth')->name('dashboard');

//Facility Management
Route::get('facilities-management', [FacilityController::class, 'index'])->name('facilities.index')->middleware('auth');
Route::post('create-facility', [FacilityController::class, 'store'])->middleware('auth');
Route::delete('delete-facility/{facility}', [FacilityController::class, 'destroy'])->middleware('auth')->name('facilities.destroy');
Route::patch('/update-facility/{id}', [FacilityController::class, 'update'])->name('facility.update');
// Certificates
Route::get('certificates', [CertificatesController::class, 'index'])->name('certificates.index')->middleware('auth');
Route::get('/certificates/get-participants/{eventId}', [CertificatesController::class, 'getParticipants']);
Route::get('/certificates/{participantId}/{eventId}', [CertificatesController::class, 'showMedTechCertificate'])->name('certificates.medtech.show')->middleware('auth');


//QRScanner
Route::get('qr-scanner', [QrScannerController::class, 'index'])->name('qr-scanner.index')->middleware('auth');

// Handle retrieving of option fields
Route::get('get-regions', [RegionsController::class, 'getRegions'])->middleware('auth');
Route::get('get-provinces/{psgcCode}', [RegionsController::class, 'getProvinces'])->middleware(middleware: 'auth');
Route::get('get-municipalities/{psgcCode}', [RegionsController::class, 'getMunicipalities'])->middleware(middleware: 'auth');
Route::get('get-barangay/{psgcCode}', action: [RegionsController::class, 'getBarangays'])->middleware(middleware: 'auth');
Route::get('get-facilities/{psgcCode}', action: [RegionsController::class, 'getFacilities'])->middleware(middleware: 'auth');

require __DIR__ . '/settings.php';
