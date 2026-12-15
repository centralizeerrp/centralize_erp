<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;


use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

// when updated dates
use App\Http\Controllers\AttendanceController;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $itemsPerPage = 10; // Set the number of items per page
        $data = Event::paginate($itemsPerPage);

        $events = Event::where('user_id', auth()->id())->paginate($itemsPerPage);
        return view('events.index', compact('events'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
        return view('events.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'start_at' => [
                'required',
                'date',
                'after_or_equal:today', // Start date must be greater than or equal to today
            ],
            'end_at' => [
                'required',
                'date',
                'after_or_equal:start_at', // End date must be greater than or equal to start date
                'after_or_equal:today', // End date must be greater than or equal to today
            ],
        ]);

        // Generate a random unique code for the event
        $uniqueCode = Str::random(20); // Change the number inside random() to control the length of the code

        // Check if the code already exists in the database, if it does, generate a new one
        while (Event::where('code', $uniqueCode)->exists()) {
            $uniqueCode = Str::random(20); // Generate a new code
        }

        Event::create([
            'name' => $request->input('name'),
            'start_at' => $request->input('start_at'),
            'end_at' => $request->input('end_at'),
            'user_id' => auth()->id(),
            'type' => $request->input('type'),
            'facility' => $request->input('facility'),
            'code' => $uniqueCode, // Use the hashed id as the code
            // Set other event properties here
        ]);

        return redirect()->route('events.index')->with('success', 'Event created successfully!');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
        $event = Event::where('id', $id)
                        ->where('user_id', auth()->id())
                        ->firstOrFail();

        return view('events.edit', compact('event'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
        $request->validate([
            'name' => 'required',
            'start_at' => [
                'required',
                'date',
            ],
            'end_at' => [
                'required',
                'date',
                'after_or_equal:start_at', // End date must be greater than or equal to start date
                'after_or_equal:today', // End date must be greater than or equal to today
            ],
            // Add more validation rules as needed
        ]);
    
        // Find the event to update
        $event = Event::where('id', $id)
                      ->where('user_id', auth()->id())
                      ->firstOrFail();
    
        // Check if the current date is less than the end_at date
        if ($event->end_at > now()->toDateString()) {
            // Allow updating the end_at date
            $event->update([
                'name' => $request->input('name'),
                'start_at' => $request->input('start_at'),
                'end_at' => $request->input('end_at'),
                'type' => $request->input('type'),
                'facility' => $request->input('facility'),
                // Update other event properties here
            ]);
    

            
            
         // Retrieve all event participants for this event
        $eventParticipants = $event->eventParticipants;
        
        // Update attendance dates if the event has participants
        if ($eventParticipants->count() > 0) {


            $attendanceController = new AttendanceController();
            foreach ($eventParticipants as $eventParticipant) {
                $attendanceController->updateDates($eventParticipant, $request->input('start_at'), $request->input('end_at'));
            }
        }
    
            return back()->with('success', 'Event updated successfully!');
        } else {
            // If the current date is not less than the end_at date, disallow updating
            return back()->with('error', 'You cannot update the start_at date or edit the end_at date since the current date is not less than the end date.');
        }
    }
    

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $event = Event::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        // Retrieve all event participants for this event
        $eventParticipants = $event->eventParticipants;

        // Loop through the event participants and delete them along with their attendances
        foreach ($eventParticipants as $eventParticipant) {
            $eventParticipant->delete();
        }

        // Finally, delete the event itself
        $event->delete();

        return redirect()->route('events.index')->with('success', 'Event deleted successfully!');
    }

}
