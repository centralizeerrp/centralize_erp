<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\EventParticipant;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{



    public function index()
    {
        return Inertia::render("Attendance");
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
