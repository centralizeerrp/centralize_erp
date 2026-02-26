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
        $search = $request->get('search');

        $event = Event::with([
            'clusters.facilities',
        ])->find($eventId);



        $eventParticipants = $event->eventParticipants()
            ->with(['participant', 'attendances'])
            ->when($search, function ($q) use ($search) {
                $q->whereHas('participant', function ($query) use ($search) {
                    $query->where(function ($q2) use ($search) {
                        $q2->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
                });
            })
            ->orderByDesc('created_at')
            ->paginate(5)
            ->withQueryString();
        return Inertia::render(
            // Diko alam bat ganto
            "Attendance",
            [
                "event" => [
                    ...$event->toArray(),
                    "logo" => $event->logo(),

                ],
                "filters" => [
                    "search" => $search,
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
