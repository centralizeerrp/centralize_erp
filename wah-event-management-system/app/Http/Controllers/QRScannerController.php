<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Participant;
use App\Models\Attendance;
use App\Models\EventParticipant;

use Carbon\Carbon;

class QRScannerController extends Controller
{
    public function scan(Request $request)
    {
        // Validate the request data (you may need to add more validation rules if required)
        $request->validate([
            'qrResult' => 'required|string',
            'currentDate' => 'required|date',
        ]);

        $result = $request->qrResult;
        $currentDate = $request->currentDate;

        // Retrieve the event_attendee ID based on the QR code result
        $event_participant_id = EventParticipant::where('attendance_code', $result)->value('id');

        // Check if the event_attendee ID exists
        if ($event_participant_id !== null) {
            // Check if the attendance has already been marked for the current date
            $attendance = Attendance::where('event_participants_id', $event_participant_id)
                ->where('date_on', $currentDate)
                ->first();

            // ============= Default hour is 8 hours =============
            // - may possibly be subject to change 
            $hourAdded = 8;

            if (!$attendance) {
                //attendance record does not exist rn lel
            } else {
                // If the attendance record exists, update only the 'hours_attended'
                
                if(!$attendance->hasAttended){
                    $attendance->update([
                        'hours_attended' => $attendance->hours_attended + $hourAdded,
                        'hasAttended' => true,
                    ]);
                    return response()->json(['attendanceChecked' => true, 'isReapeat' => false]);                
                }else{                    
                    // Attendance already attended
                    \Log::info("[Repeat] Attendance hours has already been updated for Event Attendee ID: {$event_participant_id}, Date: {$currentDate}");

                    return response()->json(['attendanceChecked' => true, 'isReapeat' => true]);
                }



                // Log the successful attendance update
                \Log::info("[Sucsess] Attendance hours updated for Event Attendee ID: {$event_participant_id}, Date: {$currentDate}");

                return response()->json(['attendanceChecked' => false]);
                }

            
        } else {
            // Log the event attendee not found
            \Log::info("Participant not found for QR code: {$result}");
        }

        return response()->json(['attendanceChecked' => false]);
    }
}
