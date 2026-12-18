<?php

use App\Http\Controllers\YearToDateComparisonController;

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\ItemRequestController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\AdminSetupController;
use App\Http\Controllers\DocumentController;
use App\Http\Middleware\Admin;

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware(['auth', 'staff.approved', 'check.admin.setup'])->group(function () {
    Route::get('/dashboard', [ItemController::class, 'index'])->name('dashboard');
    Route::get('/documents', [DocumentController::class, 'index'])->name('items.documents');
    Route::get('/documents/disposal', [DocumentController::class, 'disposal'])->name('items.documents.disposal');
    Route::get('/documents/donation', [DocumentController::class, 'donation'])->name('items.documents.donation');
    Route::get('/documents/return', [DocumentController::class, 'returned'])->name('items.documents.return');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/asset-management', [ItemController::class, 'assetManagement'])->name('items.asset_management');
    Route::get('/asset-management/history-pagination', [ItemController::class, 'getHistoryPagination'])->name('items.history_pagination');

    // Assign actions
    Route::post('/items/assign', [ItemController::class, 'assignStore'])->name('items.assign.store');
    Route::patch('/items/assign/{assignedItem}/return', [ItemController::class, 'returnAssignedItem'])->name('items.returnAssigned');
    Route::post('/items/assign/return-multiple', [ItemController::class, 'returnAssignedItemsBulk'])->name('items.returnAssignedMultiple');
    // Transfer actions
    Route::patch('/items/transfer/{assignedItem}', [ItemController::class, 'transfer'])->name('items.transfer');
    Route::delete('/items/dispose/assigned/{assignedItem}', [ItemController::class, 'disposeAssigned'])->name('items.dispose.assigned');

    // Borrow actions
    Route::post('/items/borrow', [ItemController::class, 'borrow'])->name('items.borrow');
    Route::patch('/items/{borrowedItem}/return', [ItemController::class, 'returnItem'])->name('items.return');
    Route::post('/items/borrow/return-multiple', [ItemController::class, 'returnBorrowedItemsBulk'])->name('items.returnBorrowedMultiple');
    Route::delete('/items/dispose/borrowed/{borrowedItem}', [ItemController::class, 'disposeBorrowed'])->name('items.dispose.borrowed');

    // MR generation
    Route::get('/items/generate-mr', [ItemController::class, 'generateMr'])->name('items.generateMr');

    // Barcode generation
    Route::get('/items/generate-barcode', [ItemController::class, 'generateBarcode'])->name('items.generateBarcode');
    Route::post('/items/generate-barcodes-bulk', [ItemController::class, 'generateBarcodesBulk'])->name('items.generateBarcodesBulk');
    Route::get('/items/barcode-selection', [ItemController::class, 'getFilteredBarcodeSelection'])->name('items.barcodeSelection');

    // Mobile scanner session creation (auth required)
    Route::get('/mobile-scanner-create', [ItemController::class, 'createMobileScannerSession'])->name('mobile.scanner.create');

    // Regular user routes
    Route::get('/items', [ItemController::class, 'index'])->name('items.index');
    Route::get('/items/{item}', [ItemController::class, 'show'])->name('items.show');

    // QR Scanner page
    Route::get('/items/qr_scanner', [ItemController::class, 'qrScanner'])->name('items.qr_scanner');

    // Routes for adding and editing items
    Route::get('/create', [ItemController::class, 'create'])->name('items.create');
    Route::post('/items', [ItemController::class, 'store'])->name('items.store');
    Route::get('/items/{item}/edit', [ItemController::class, 'edit'])->name('items.edit');
    Route::put('/items/{item}', [ItemController::class, 'update'])->name('items.update');
    Route::delete('/items/{item}', [ItemController::class, 'destroy'])->name('items.destroy');
    Route::patch('/items/{item}', [ItemController::class, 'editStatus'])->name('items.editStatus');
    Route::post('/items/{item}/restock', [ItemController::class, 'restock'])->name('items.restock');

    // Export low stock items to Excel
    Route::get('/items/lowstock/export', [ItemController::class, 'exportLowStockToExcel'])->name('items.lowstock.export');
    // Employee route (admin only)
    Route::middleware('admin')->group(function () {
        Route::get('/employees', [EmployeeController::class, 'index'])->name('employees.index');
        Route::get('/employees/pending', [EmployeeController::class, 'pending'])->name('employees.pending');
        Route::get('/employees/{id}/approve', [EmployeeController::class, 'approveForm'])->name('employees.approve');
        Route::post('/employees/{id}/approve', [EmployeeController::class, 'approve'])->name('employees.approve.submit');
        Route::post('/employees/{id}/decline', [EmployeeController::class, 'decline'])->name('employees.decline');
        Route::post('/employees', [EmployeeController::class, 'store'])->name('employees.store');
        Route::post('/employees/{id}/toggle-position', [EmployeeController::class, 'togglePosition'])->name('employees.togglePosition');
        Route::post('/employees/{id}/verify-super-admin-promotion', [EmployeeController::class, 'verifySuperAdminPromotion'])->name('employees.verifySuperAdminPromotion');
        Route::patch('/employees/{id}/archive', [EmployeeController::class, 'archive'])->name('employees.archive');
        Route::delete('/employees/{id}', [EmployeeController::class, 'destroy'])->name('employees.destroy');

        // Role management (AJAX - admin only)
        Route::post('/roles', [RoleController::class, 'store'])->name('roles.store');
        Route::put('/roles/{role}', [RoleController::class, 'update'])->name('roles.update');
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');

        // Reports (admin only)
        Route::get('/reports/stocks', [ReportsController::class, 'stocks'])->name('reports.stocks');
        Route::get('/reports/export-requests', [ReportsController::class, 'exportMostRequested'])->name('reports.export.requests');
        Route::get('/reports/year-to-date-export', [YearToDateComparisonController::class, 'export'])->name('year_to_date.export');
    });

    Route::get('/request', [ItemRequestController::class, 'create'])->name('request.index');
    Route::post('/request', [ItemRequestController::class, 'store'])->name('request.store');
    Route::get('/request/retrieve', [ItemController::class, 'retrieveRequestItems'])->name('request.retrieve');
    Route::get('/requests', [ItemRequestController::class, 'index'])->name('requests.index');
    Route::put('/items/requests/{request}/{status}', [ItemRequestController::class, 'update'])->name('items.request.update');
    Route::post('/items/{item}/request', [ItemController::class, 'requestItem'])->name('items.request');
    Route::delete('/items/request/{request}/cancel', [ItemController::class, 'cancelRequest'])->name('items.cancelRequest');
});

require __DIR__ . '/auth.php';

// Route for updating item status (dispose, donate, return)
Route::post('/items/update-status', [App\Http\Controllers\ItemActionController::class, 'updateStatus'])->name('items.updateStatus');

// API Routes for admin setup
Route::middleware(['auth'])->group(function () {
    Route::get('/api/roles', [AdminSetupController::class, 'getRoles'])->name('api.roles');
    Route::get('/api/positions', [AdminSetupController::class, 'getPositions'])->name('api.positions');
});

// My Assigned Items route (directly included to avoid route loading issues)
Route::middleware(['auth', 'staff.approved'])->group(function () {
    Route::get('/my-assigned-items', [ItemController::class, 'myAssignedItems'])->name('items.my_assigned');
});

// Admin setup modal route
Route::middleware(['auth'])->group(function () {
    Route::get('/admin-setup', [AdminSetupController::class, 'show'])->name('admin.setup');
    Route::post('/admin-setup', [AdminSetupController::class, 'updateAdminPosition'])->name('admin.setup.update');
});

// Mobile scanner routes (token-based auth, no login required)
Route::get('/mobile-scanner/{token}', [ItemController::class, 'mobileScannerPage'])->name('mobile.scanner.page');
Route::post('/mobile-scanner/{token}/assign', [ItemController::class, 'mobileScannerAssign'])->name('mobile.scanner.assign');
Route::post('/mobile-scanner/{token}/borrow', [ItemController::class, 'mobileScannerBorrow'])->name('mobile.scanner.borrow');

// Preview route for the custom 403 page
Route::get('/forbidden', function () {
    abort(403, 'Unauthorized access - Admin privileges required');
})->name('errors.403');

// Fallback route for 404 errors
Route::fallback(function () {
    return response()->view('errors.404', [], 404);
});
