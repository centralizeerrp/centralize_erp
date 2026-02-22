<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{



    public function show(Request $request, $eventId)
    {

        $event = Event::with([
            'clusters.facilities',
        ])->find($eventId);

        $eventParticipants = $event->eventParticipants()
            ->with(['participant', 'attendances'])
            ->paginate(10);

        return Inertia::render(
            "Attendance",
            [
                "event" => $event,
                "eventParticipants" => $eventParticipants
            ]
        );
    }
}
