<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Event;

class CertificatesController extends Controller
{
  public function index()
{
    $today = now();

    $events = Event::query()
        // 1. Load the actual participants, not just the bridge table
        ->with(['participants', 'facility', 'municipality']) 
        ->where('end_at', '<', $today)
        ->orderBy('end_at', 'desc')
        ->paginate(10)
        // 2. This keeps your URL parameters (like ?page=2) working with Inertia
        ->withQueryString(); 

    return Inertia::render("Certificates", [
        "events" => $events
    ]);
}
}
