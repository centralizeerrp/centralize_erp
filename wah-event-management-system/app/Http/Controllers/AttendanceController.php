<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Event;
use App\Models\Participant;
use App\Models\Attendance;
use App\Models\EventParticipant;

use Carbon\Carbon;


class AttendanceController extends Controller
{

  
    public function view($eventId)
    {
        // Fetch the event data with pagination
        $event = Event::with('participants.attendances')->find($eventId);

        // Check if the event exists
        if (!$event) {
            return abort(404); // Or handle the case when the event is not found
        }
        // Paginate the participants with 10 items per page
        $participants = $event->participants()->paginate(10);

        return view('attendance.view', compact('event', 'participants'));
    }

    public function update(Request $request, $event_participants_id, $date_on)
    {
        // Validate the incoming data
        $request->validate([
            'hasAttended' => 'nullable|boolean',
            'hours_attended' => 'required|integer|min:0|max:8', // Add min and max validation
        ]);
    
        $attendance = Attendance::where('event_participants_id', $event_participants_id)
                                ->where('date_on', $date_on)
                                ->first();
                        
        if ($attendance) {
            $hasAttended = $request->hasAttended ?? false; // Default to false if null
    
            // Update the hours_attended value based on hasAttended
            $hoursAttended = $hasAttended ? $request->hours_attended : 0;
    
            $attendance->update([
                'hasAttended' => $hasAttended,
                'hours_attended' => $hoursAttended,
            ]);
    
            return back()->with('success', 'Attendance record updated successfully.');
        }
    
        return back()->with('error', 'Attendance record not found.');
    }
    

    // Function for updating dates when event dates are modified 
    public function updateDates($eventParticipant, $newStartAt, $newEndAt) {
        $newStartDate = Carbon::parse($newStartAt);
        $newEndDate = Carbon::parse($newEndAt);

        // Delete corresponding attendances outside the date range
        $eventParticipant->attendances()
            ->where(function ($query) use ($newStartDate, $newEndDate) {
                $query->where('date_on', '<', $newStartDate)
                    ->orWhere('date_on', '>', $newEndDate);
            })
            ->delete();

        $existingAttendances = $eventParticipant->attendances()
            ->whereBetween('date_on', [$newStartDate, $newEndDate])
            ->get();

        \Log::info("Existing Attendances: " . $existingAttendances);

        // ... rest of your existing code ...

        // Add missing attendances for extended date range
        while ($newStartDate <= $newEndDate) {
            $existingAttendance = $eventParticipant->attendances()
                ->where('date_on', $newStartDate)
                ->first();

            if (!$existingAttendance) {
                \Log::info("Creating Attendance: " . $newStartDate);
                $attendance = Attendance::create([
                    'event_participants_id' => $eventParticipant->id,
                    'date_on' => $newStartDate,
                    'hasAttended' => 0,
                    'hours_attended' => 0,
                ]);
            }

            // Add one day to the newStartDate variable
            $newStartDate->addDay();
        }
    }




        


}