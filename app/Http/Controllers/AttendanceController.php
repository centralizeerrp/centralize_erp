<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\EventParticipant;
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


    public function update(Attendance $attendance, Request $request)
    {


        $fields = $request->validate([
            'hasAttended' => 'required|boolean',
            'hours_attended' => 'required|integer'
        ]);

        $oldHours = $attendance->hours_attended;

        $attendance->fill($fields);
        $attendance->eventParticipant->total_hours_attended;
        if ($attendance->isDirty()) {
            $attendance->save();
            $difference = $attendance->hours_attended - $oldHours;
            $attendance->eventParticipant
                ->increment('total_hours_attended', $difference);
        }
        return back();
    }
}
