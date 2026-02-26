<?php

namespace App\Http\Controllers;

use App\Models\EventParticipant;
use App\Models\Facility;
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
        ->where('end_at', '<', $today)// Eager load your relationships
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
        // 1. Fetch the event record once
        $event = Event::findOrFail($eventId);
        
        // 2. Conditionally load the relationships on the ALREADY fetched object
        if ($event->type === "Cluster") {
            // load() is for objects you already have in memory
            $event->load(['participants', 'clusters']);
        } else {
            $event->load('participants');
        }

        // 3. Return the data
        return response()->json($event->participants);

    } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
        return response()->json(['error' => 'Event not found'], 404);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }   
}

public function showMedTechCertificate($participantId,$event_id,Request $request)
{
    $event= Event::findOrFail($event_id);
    $accreditationCode = $request->query('accred_code', '');
    $fac_id=Facility::where('code',$event->facility_code)->first()->id ?? null;
    $topicsJson = $request->query('topics');
    $selectedTopics = $topicsJson ? json_decode(urldecode($topicsJson), true) : [];

$isCPD = $request->query('cpd') === 'true';
$cpdCode = $request->query('cpd_code', '');

$totalHours= EventParticipant::where('participant_id', $participantId)->where('event_id', operator: $event_id)->first()->total_hours_attended ?? 0;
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
        'totalHours' => $totalHours,
        'fac_id' => $fac_id,
        'selectedTopics' => $selectedTopics,
        'accreditationCode' => $accreditationCode,
    ]);
}
}


