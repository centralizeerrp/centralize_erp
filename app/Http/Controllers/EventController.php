<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Facility;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Pest\Support\Str;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {

        $events = Event::where('user_id', Auth::id())->orderBy('created_at', 'desc')->paginate(10);

        return Inertia::render('Events', [
            'eventsList' => $events
        ]);
    }
    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {


        $fields = $request->validate([
            'name' => 'required|string',
            'facility_code' => 'nullable|string',
            'start_at' => 'required|string',
            'end_at' => 'required|string',
            'type' => 'required|string',
            'leader' => 'required|string',
            'position' => 'required|string',
            'logo' => 'string|nullable',
            'region' => 'string|required',
            'province' => 'string|required',
            'municipality' => 'string|required',
            'barangay' => 'string|required',
            'address' => 'string|required',
        ]);

        $fields['user_id'] = Auth::user()->id;
        $fields['code'] = Str::random(20);

        if (isset($fields['facility_code'])) {
            $facility = Facility::where('code', $fields['facility_code'])->first();
            $fields['facility'] = $facility->facility_name;
        }


        Event::create($fields);
        return back();
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //s\
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
