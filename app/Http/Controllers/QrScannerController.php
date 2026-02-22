<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class QrScannerController extends Controller
{
    public function index()
    {
        return  Inertia::render("QRScanner");
    }
}
