<?php

namespace App\Http\Controllers;

use App\Models\Municipality;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Event;
use App\Models\Participant;
use App\Models\Province;
use App\Models\Region;
use App\Models\Barangay;


class CertificatesController extends Controller
{
    public function index()
    {
       $today = now();

    $events = Event::with('eventParticipants')
        ->where('end_at', '>', $today)// Eager load your relationships
        ->orderBy('end_at', 'desc')         // Show most recently finished first
        ->paginate(10);       
                    // Paginate results, adjust as needed
          return Inertia::render(
            "Certificates",
            
         [
            "events" => $events
         ]
    ); 
    }

    public function getParticipants($eventId)
{
    try {
     // Assuming $event is the ID passed from the route
        // 1. Make sure 'participants' matches the function name in Event.php
        $event = Event::with('participants')->findOrFail($eventId);
        
        // 2. Return the collection directly
        return response()->json($event->participants);
    } catch (\Exception $e) {
        // This will help you see the real error in your logs
        return response()->json(['error' => $e->getMessage()], 500);
    }
}

public function showMedTechCertificate($participantId,$event_id,Request $request)
{

$isCPD = $request->query('cpd') === 'true';
$cpdCode = $request->query('cpd_code', ''); // Get CPD code from query parameters, default to empty string if not provided
  $participant = Participant::with(['events' => function ($query) use ($event_id) {
        $query->where('events.id', $event_id); // Only get the specific event
    }, 'events.facilityCode'])
    ->findOrFail($participantId);

    $eventData = $participant->events->first();

    $region= Region::where('psgc_10_digit_code', $eventData->region)->first()->name ?? 'Unknown Region';
    $province= Province::where('psgc_10_digit_code', $eventData->province)->first()->name ?? 'Unknown Province';
  $municipality= Municipality::where('psgc_10_digit_code', $eventData->municipality)->first()->name ?? 'Unknown Municipality';
  $barangay= Barangay::where('psgc_10_digit_code', $eventData->barangay)->first()->name ?? 'Unknown Barangay';

  

    if (!$eventData) {
        return back()->with('error', 'Participant is not registered for this specific event.');
    }

    // $eventData = $participant->eventParticipants->first()->event;

    // Notice the path: 'components/certificateTemps/medTechCert'
    // Inertia assumes you are starting from resources/js/Pages/
   
    return Inertia::render('certificateTemps/medTechCert', [
        'data' => $participant,
        'eventData' => $eventData,
        'region' => $region,
        'province' => $province,
        'municipality' => $municipality,
        'barangay' => $barangay,
        'isCPD' => $isCPD,
        'cpdCode' => $cpdCode,
    ]);
}
}


