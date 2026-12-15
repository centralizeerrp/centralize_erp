<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventParticipant; // Add this line
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EventParticipantController extends Controller
{
        // Delete event participant relation
    public function destroy($event_id, $participant_id)
    {

        $event_participant = EventParticipant::where('event_id', $event_id)
                                            ->where('participant_id', $participant_id)
                                            ->firstOrFail();
       
        // Delete the participant
        $event_participant->delete();
    
        return back()->with('success', 'Participant deleted successfully.');
    }

}