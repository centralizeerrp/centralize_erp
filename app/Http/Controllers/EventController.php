<?php

namespace App\Http\Controllers;

use App\Models\Cluster;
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



        $events = Event::with(['clusters' => function ($query) {
            $query->select('id', 'event_id', 'cluster_name');
        }])->where('user_id', Auth::id())->orderBy('created_at', 'desc')->paginate(10);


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
            // clusters

            'clusters' => 'nullable|array',
            'clusters.*.region' => 'string|required_with:clusters',
            'clusters.*.province' => 'string|required_with:clusters',
            'clusters.*.municipality' => 'string|required_with:clusters',
            'clusters.*.barangay' => 'string|required_with:clusters',
            'clusters.*.cluster_name' => 'string|required_with:clusters',
            'clusters.*.address' => 'string|required_with:clusters',
            'clusters.*.facilities' => 'array|nullable|required_with:clusters',

        ]);

        $fields['user_id'] = Auth::user()->id;
        $fields['code'] = Str::random(20);
        if (isset($fields['facility_code'])) {
            $facility = Facility::where('code', $fields['facility_code'])->first();
            $fields['facility'] = $facility->facility_name;
        }


        $event =  Event::create($fields);


        if ($fields['type'] === 'Cluster' && isset($fields['clusters'])) {

            foreach ($fields['clusters'] as $clusterData) {

                $clusterToSave = $clusterData;
                unset($clusterToSave['facilities']);
                $cluster =  $event->clusters()->create($clusterToSave);

                if (isset($clusterData['facilities'])) {
                    $cluster->facilities()->attach($clusterData['facilities']);
                }
            }
        }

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
