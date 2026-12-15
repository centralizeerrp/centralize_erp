<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ParticipantController; // Import the ParticipantController

use App\Models\Event;
use App\Models\Participant;
use App\Models\EventParticipant;
use App\Models\Attendance;

use Illuminate\Http\Request;
use Illuminate\Support\Str;

use Carbon\Carbon;


class EventRegistrationFormController extends Controller
{
    
    // View registration form of event
    public function showRegistrationForm($eventCode)
    {
        $event = Event::where('code', trim($eventCode))->firstOrFail();
        return view('events.event-registration-form', compact('eventCode'));
    }

    /* [Note: this may seem reduntant at first but this was created to follow the ff:]
     * 
     * - Creation of a participant should also create, event-participant relation and attendance 
     * - Participant record cannot duplicate but can attend mutiple events hence the (event-participant) relation
     * - A user (facilitator of the event) can register/add participants to the event
     * - A participant can self register to the event
     * 
     */

    //  Function for force creation without redicrects
    public function submitRegistrationForm(Request $request, $eventCode)
    {

        // Validate the form data
        $request->validate([
            'first_name' => 'required|string',
            'middle_initial' => 'nullable|string',
            'last_name' => 'required|string',
            'suffix' => 'nullable|string',
            'designation' => 'required|string',
            'age' => 'required|integer',
            'email' => 'required|email',
            'gender' => 'required|string',
            'mobile_number' => 'required|string',
        ]);

        // Check if the participant with the given participant data already exists
        $participant = Participant::where('email', $request->input('email'))
                                ->where('first_name', $request->input('first_name'))
                                ->where('last_name', $request->input('last_name'))
                                ->first();

        // Fetch the event based on the provided event code
        $event = Event::where('code', $eventCode)->firstOrFail();
        
        // Check if the participant is already associated with the event
        $eventParticipant = EventParticipant::where('event_id', $event->id)
                                            ->where('participant_id', $participant ? $participant->id : null)
                                            ->first();
 
        //   If participant exists and is already associated with the event, return back with an error message
        if ($eventParticipant) {
            \Log::info("DUPLICATE CONDITION YYYY: IM HEERREE!!!!!");
            return false;
        }

        // If participant exists, use the existing participant
        if ($participant) {
            \Log::info("DUPLICA]XAXAWDKJABSKEE!!!!!");
            $participantId = $participant->id;
        } else {
            // Create a new participant record
            $newParticipant = new Participant([
                'first_name' => $request->input('first_name'),
                'middle_initial' => $request->input('middle_initial'),
                'last_name' => $request->input('last_name'),
                'suffix' => $request->input('suffix'),
                'designation' => $request->input('designation'),
                'age' => $request->input('age'),
                'email' => $request->input('email'),
                'gender' => $request->input('gender'),
                'mobile_number' => $request->input('mobile_number'),
            ]);
            $newParticipant->save();

            $participantId = $newParticipant->id;
        }

        // Generate a random unique code for the event
        $uniqueCode = Str::random(10);

        // Check if the code already exists in the database, if it does, generate a new one
        while (EventParticipant::where('attendance_code', $uniqueCode)->exists()) {
            $uniqueCode = Str::random(10);
        }

        // Create a new event participant record
        $eventParticipant = EventParticipant::create([
            'event_id' => $event->id,
            'participant_id' => $participantId,
            'total_hours_attended' => 0,
            'attendance_code' => $uniqueCode,
        ]);

        /*  Creates attendance records for each day of the event
         *  created for: editable hours/attended status of each day for each participant
         * 
         *  Note: This implementation would have an  O(m * n) growth
         */
        $date_on = Carbon::parse($event->start_at);
        $end_at = Carbon::parse($event->end_at);

        while ($date_on <= $end_at) {
            $attendance = Attendance::create([
                'event_participants_id' => $eventParticipant->id,
                'date_on' => $date_on,
                'hasAttended' => 0,
                'hours_attended' => 0,
            ]);

            // Add one day to the date_on variable
            $date_on->addDay();
        }
        \Log::info("DUPLICATE CONDITION XXX: " . $eventParticipant->attendance_code);
        // No redirects so I can use this for force add participant later
        return $eventParticipant;
    }

    // For participants page, with redirect
    public function register(Request $request, $eventCode)
    {
        // Call the submitRegistrationForm() method of the controller
        if(!($registrationResult = $this->submitRegistrationForm($request, $eventCode))){
            \Log::info("DUPLICATE CONDITION XXX: ALREADDYYY EXISTR ");
            return back()->with('error', 'Participant is already registered for this event.');
        }
// Select * from event where event_participantID = 1;
        

        if ($registrationResult &&  $registrationResult->attendance_code != NULL ) {
            // Registration was successful, and the $eventParticipant variable should be available
            // Redirect the participant to their QR Code
            return redirect()->route('qr.participant-qr', ['attendanceCode' => $registrationResult->attendance_code])->with('success', 'Registration successful! You can now attend the event.');
        } else {
            // Registration failed
            return back()->with('error', 'An error occurred while processing your registration. Please try again later.');
        }
    }

        // For participants page, with redirect
    public function create(Request $request, $eventCode)
    {
            // Call the submitRegistrationForm() method of the controller
            $registrationResult = $this->submitRegistrationForm($request, $eventCode);
    
            if ($registrationResult) {
                // Registration was successful, and the $eventParticipant variable should be available
                // Redirect the participant to their QR Code
                return back()->with('success', 'Registration successful! Participant added.');
            } else {
                // Registration failed
                return back()->with('error', 'An error occurred while processing the registration. Please try again later.');
            }
    }

    
    // Modify this method to accept the attendanceCode as a parameter
    public function showParticipantQRView($attendanceCode)
    {
        // Use the $attendanceCode to retrieve the relevant participant data from the database
        // For example:
        $participant = EventParticipant::where('attendance_code', $attendanceCode)->first();

        // Check if the participant exists and return the view with the participant data
        if ($participant) {
            return view('qr.event-participation-qr', compact('participant'));
        } else {
            // If participant not found, handle the error (e.g., redirect or show error view)
        }
    }

    
}
