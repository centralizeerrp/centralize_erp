<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{



    public function show(Request $request, $eventId)
    {


        // Retrives all clusters with coresponding eventId and all the facilities under those cluster.
        $event = Event::with([
            'clusters.facilities',
        ])->find($eventId);


        // Renders the participant table
        $eventParticipants = $event->eventParticipants()
            ->with(['participant', 'attendances'])->orderByDesc('created_at')
            ->paginate(10);

        return Inertia::render(
            "Attendance",
            [
                "event" => [
                    ...$event->toArray(),
                    "logo" => $event->logo()
                ],
                "eventParticipants" => $eventParticipants
            ]
        );
    }
}
