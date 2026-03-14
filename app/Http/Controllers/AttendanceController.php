<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Event;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AttendanceController extends Controller
{



    public function index(Request $request)
    {
        $search = $request->get("search");
        $filterBy = $request->get("filterBy", "All");
        $statusBy = $request->get("statusBy", "All");

        $events = Event::with('clusters:id,event_id,cluster_name')->when($filterBy !== "All", function ($qq) use ($filterBy) {
            $qq->where("type", $filterBy);
        })->when($search, function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%");
        })->when($statusBy !== "All", function ($q) use ($statusBy) {
            if ($statusBy === "Upcoming") {
                $q->whereDate('start_at', '>', today());
            } elseif ($statusBy === "Finished") {
                $q->whereDate('end_at', '<', today());
            } elseif ($statusBy === "Ongoing") {
                $q->whereDate('start_at', '<=', today())
                    ->whereDate('end_at', '>=', today());
            }
        })
            ->where('user_id', Auth::id())->orderBy('created_at', 'desc')->paginate(10)->withQueryString();

        return Inertia::render('Attendance', [
            'eventsList' => $events,
            "filters" => [
                "search" => $search,
                "filterBy" => $filterBy,
                "statusBy" => $statusBy
            ]
        ]);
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

    public function show(Request $request, Event $event)
    {




        $search = $request->get('search', "");


        $selectedDate = $request->input('date', $event->start_at);

        $dateRange = collect(CarbonPeriod::create($event->start_at, $event->end_at))->map(fn($d) => $d->format('Y-m-d'))->values();
        $eventParticipants = $event->eventParticipants();


        $present  = DB::table('attendance')->join('event_participants', "event_participants.id", "=", "attendance.event_participants_id")
            ->where('event_participants.event_id', $event->id)
            ->where('attendance.date_on', $selectedDate)
            ->where('attendance.hasAttended', 1)->count();

        $absent = DB::table('attendance')->join('event_participants', 'event_participants.id', '=', "attendance.event_participants_id")
            ->where('event_participants.event_id', $event->id)
            ->where('attendance.date_on', $selectedDate)->where('attendance.hasAttended', 0)->count();

        $numberOfPaticipant = $event->eventParticipants()->count();
        $eventParticipants  = $event->eventParticipants()->with(['participant', 'attendances' => fn($q) => $q->where('date_on', $selectedDate)])
            // WHen search is present, use this function
            ->when($search, function ($q) use ($search) {
                // Only include participants on the search function
                $q->whereHas('participant', function ($q2) use ($search) {
                    // Find matching first_name
                    $q2->where('first_name', 'like', "%{$search}%")
                        // or matching last_name
                        ->orWhere("last_name", "like", "%{$search}%");
                });
            })
            ->paginate(5)->withQueryString();



        // Retrieveing all the present and absent on all days to be displayed as graph
        $presentAbsent = DB::table("event_participants as ep")->join("attendance as a", "ep.id", "=", "a.event_participants_id")
            ->where('ep.event_id', $event->id)->select('a.date_on', DB::raw('SUM(CASE WHEN a.hasAttended = 1 THEN 1 ELSE 0 END) AS present'), DB::raw('SUM(CASE WHEN a.hasAttended = 0 THEN 1 ELSE 0 END) AS absent'))
            ->groupBy('a.date_on')->get()->map(function ($value) {
                return [
                    "date_on" => Carbon::parse($value->date_on)->format('m/d/Y'),
                    "present" => $value->present,
                    "absent" => $value->absent
                ];
            });


        return Inertia::render('SpecificAttendance', [
            "eventParticipants" => $eventParticipants,
            "numberOfParticipant" => $numberOfPaticipant,
            "present" => $present,
            "absent" => $absent,
            "selectedDate" => $selectedDate,
            "dateRange" => $dateRange,
            "event" => $event,

            "presentAbsent" => $presentAbsent,
            //Will be used fr search function
            "filters" => ["search" =>  $search]
        ]);
    }
}
