<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Facility;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;

class FacilityController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $facilities = Facility::with([
            'region',
            'province',
            'municipality',
            'barangay',
        ])
            ->where('code', 'LIKE', 'WAH%')
            ->orderBy('facility_name', 'asc')
            ->paginate(10);

        return Inertia::render(
            'Facility',
            [
                'facilities' => $facilities,
            ]
        );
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
        $request->validate([
            'facility_name' => 'required|string',
            'wah_code' => 'required|string',
            'short_code' => 'required|string',
            'region_code' => 'required|string',
            'province_code' => 'required|string',
            'municipality_code' => 'required|string',
            'barangay_code' => 'required|string',
        ]);

        $theSameCodeExists = Facility::withTrashed()->where('code', $request->wah_code)->exists();
        $theSamgeShortCodeExists = Facility::withTrashed()->where('short_code', $request->short_code)->exists();
        if ($theSameCodeExists) {
            throw ValidationException::withMessages([
                'wah_code' => 'The WAH code already exists.',
            ]);
        }
        if ($theSamgeShortCodeExists) {
            throw ValidationException::withMessages([
                'short_code' => 'The short code already exists.',
            ]);
        }

        Facility::create([
            'facility_name' => $request->facility_name,
            'code' => $request->wah_code,
            'short_code' => $request->short_code,
            'region_code' => $request->region_code,
            'province_code' => $request->province_code,
            'municipality_code' => $request->municipality_code,
            'barangay_code' => $request->barangay_code,
        ]);

        return redirect()->route('facilities.index')->with('success', 'Facility created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Facility $facility)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Facility $facility)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'facility_name' => 'required|string|max:255',
            'wah_code' => 'required|string',
            'short_code' => 'required|string',
            'region_code' => 'required',
            'province_code' => 'required',
            'municipality_code' => 'required',
            'barangay_code' => 'required',
        ]);

        $facility = Facility::findOrFail($id);

        // Uniqueness checks (include soft-deleted so unique DB codes stay reserved)
        $theSameCodeExists = Facility::withTrashed()
            ->where('code', $validated['wah_code'])
            ->where('id', '!=', $id)
            ->exists();
        $theSameShortCodeExists = Facility::withTrashed()
            ->where('short_code', $validated['short_code'])
            ->where('id', '!=', $id)
            ->exists();
        if ($theSameCodeExists) {
            throw ValidationException::withMessages([
                'wah_code' => 'The WAH code already exists.',
            ]);
        }
        if ($theSameShortCodeExists) {
            throw ValidationException::withMessages([
                'short_code' => 'The short code already exists.',
            ]);
        }

        DB::transaction(function () use ($facility, $validated) {
            $oldCode = $facility->code;
            $oldName = $facility->facility_name;
            $newCode = $validated['wah_code'];
            $newName = $validated['facility_name'];
            $codeChanged = $oldCode !== $newCode;

            // events.facility_code FK references facilities.code, so MySQL blocks
            // changing the parent code unless we update both sides together.
            if ($codeChanged) {
                DB::statement('SET FOREIGN_KEY_CHECKS=0');
            }

            try {
                $facility->update([
                    'facility_name' => $newName,
                    'code' => $newCode,
                    'short_code' => $validated['short_code'],
                    'region_code' => $validated['region_code'],
                    'province_code' => $validated['province_code'],
                    'municipality_code' => $validated['municipality_code'],
                    'barangay_code' => $validated['barangay_code'],
                ]);

                if ($codeChanged) {
                    Event::where('facility_code', $oldCode)->update([
                        'facility_code' => $newCode,
                    ]);
                }

                // Keep denormalized facility names in sync
                if ($oldName !== $newName) {
                    Event::where('facility_code', $newCode)->update([
                        'facility' => $newName,
                    ]);

                    EventParticipant::where('facility_name', $oldName)->update([
                        'facility_name' => $newName,
                    ]);
                }
            } finally {
                if ($codeChanged) {
                    DB::statement('SET FOREIGN_KEY_CHECKS=1');
                }
            }
        });

        return redirect()->back()->with('success', 'Facility updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Facility $facility)
    {
        // Soft delete so linked events/clusters keep historical facility references
        $facility->delete();

        return redirect()->route('facilities.index')->with('success', 'Facility deleted successfully.');
    }
}
