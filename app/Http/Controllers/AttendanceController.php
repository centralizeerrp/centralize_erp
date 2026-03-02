<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Event;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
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
        })->when($statusBy !== "All", function ($qqq) use ($statusBy) {
            if ($statusBy === "Upcoming") {
                $qqq->where("start_at", ">", now());
            } elseif ($statusBy === "Finished") {
                $qqq->where("end_at", "<", now());
            } elseif ($statusBy === "Ongoing") {
                $qqq->where("start_at", "<=", now())
                    ->where("end_at", ">=", now());
            }
        })->where('user_id', Auth::id())->orderBy('created_at', 'desc')->paginate(10)->withQueryString();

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
        $eventParticipants  = $event->eventParticipants()->with(['participant', 'attendances' => fn($q) => $q->where('date_on', $selectedDate)])->paginate(5)->withQueryString();

        return Inertia::render('SpecificAttendance', ["eventParticipants" => $eventParticipants, "numberOfParticipant" => $numberOfPaticipant,  "present" => $present, "absent" => $absent, "selectedDate" => $selectedDate, "dateRange" => $dateRange, "event" => $event]);
    }
}
