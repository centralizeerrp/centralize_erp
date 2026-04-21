<?php

namespace App\Http\Controllers;

use App\Exports\EventExport;
use App\Models\Attendance;
use App\Models\Cluster;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Facility;
use App\Models\Survey;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use App\Models\Exam;
use App\Models\ExamBankQuestion;

use Illuminate\Support\Str;

class EventController extends Controller
{

    public function index(Request $request)
    {   



        $search = $request->get("search");
        $filterBy = $request->get("filterBy", "All");
        $statusBy = $request->get("statusBy", "All");

        $events = Event::select(['id', 'name', 'start_at', 'end_at', 'type', 'facility', 'user_id'])
            ->with([
                'clusters:id,event_id,cluster_name',
                'creator:id,name' // Include creator and only select id + name
            ])
            ->when($filterBy !== "All", function ($qq) use ($filterBy) {
                $qq->where("type", $filterBy);
            })
            ->when($search, function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            })
            ->when($statusBy !== "All", function ($q) use ($statusBy) {
                if ($statusBy === "Upcoming") {
                    $q->whereDate('start_at', '>', today());
                } elseif ($statusBy === "Finished") {
                    $q->whereDate('end_at', '<', today());
                } elseif ($statusBy === "Ongoing") {
                    $q->whereDate('start_at', '<=', today())
                        ->whereDate('end_at', '>=', today());
                }
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Events', [
            'eventsList' => $events,
            "filters" => [
                "search" => $search,
                "filterBy" => $filterBy,
                "statusBy" => $statusBy
            ]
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
            'leader' => 'nullable|string|required_unless:type,Cluster',
            'position' => 'nullable|string|required_unless:type,Cluster',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'region' => 'string|required',
            'province' => 'string|required',
            'municipality' => 'string|required',
            'address' => 'string|required',
            'required_hours' => 'nullable|integer',
            
            // facilitators
            'facilitator_ids' => 'nullable|array',
            'facilitator_ids.*' => 'nullable|exists:facilitators,id',

            // clusters
            'clusters' => 'nullable|array',
            'clusters.*.region' => 'string|required_with:clusters',
            'clusters.*.province' => 'string|required_with:clusters',
            'clusters.*.municipality' => 'string|required_with:clusters',
            'clusters.*.logo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048|required_with:clusters',
            'clusters.*.cluster_name' => 'string|required_with:clusters',
            'clusters.*.facilities' => 'array|nullable|required_with:clusters',
            'clusters.*.require_signatory' => ['nullable', 'boolean'],
            'clusters.*.signatory' => 'nullable|string|required_if:clusters.*.require_signatory,1',
            'clusters.*.position' => 'nullable|string|required_if:clusters.*.require_signatory,1',

            // for exams (NOT stored on events table)
            'exam_bank' => 'nullable|string|in:private,lgu,specialized',
        ]);

        return DB::transaction(function () use ($request, $fields) {

            // Extract exam bank (do not store on events)
            $examBank = $fields['exam_bank'];
            unset($fields['exam_bank']);

            $examTitlePrefix = strtoupper($examBank);
            if ($examBank === 'lgu') {
                $examTitlePrefix = 'WAHtermelon Exam for LGU';
            } else if ($examBank === 'specialized') {
                $examTitlePrefix = 'WAHtermelon Exam for E-Claims';
            } else {
                $examTitlePrefix = 'WAHtermelon Exam for Private';
            }

            // Handle event logo
            if ($request->hasFile('logo')) {
                $fields['logo'] = $request->file('logo')->store('events-logo', 'wahems_storage');
            }

            $fields['user_id'] = Auth::user()->id;
            $fields['code'] = Str::random(20);

            if (!empty($fields['facility_code'])) {
                $facility = Facility::where('code', $fields['facility_code'])->first();
                if ($facility) {
                    $fields['facility'] = $facility->facility_name;
                }
            }

            // Remove clusters and facilitators before saving Event (not columns)
            $clusters = $fields['clusters'] ?? null;
            $facilitatorIds = $fields['facilitator_ids'] ?? [];
            unset($fields['clusters']);
            unset($fields['facilitator_ids']);

            $event = Event::create($fields);

            // VITAL PART 1: Attach facilitators to the event using the pivot table
            if (!empty($facilitatorIds)) {
                $event->facilitators()->attach(array_filter($facilitatorIds));
            }

            /**
             * Only create/link exams if event type is Training or Cluster
             */
            if (in_array($event->type, ['Training', 'Cluster'], true)) {

                // Create exams
                $preExam = Exam::create([
                    'event_id' => $event->id,
                    'exam_type' => 'pre',
                    'bank' => $examBank,
                    'title' => $examTitlePrefix . ' Pre Exam',
                ]);

                $postExam = Exam::create([
                    'event_id' => $event->id,
                    'exam_type' => 'post',
                    'bank' => $examBank,
                    'title' => $examTitlePrefix . ' Post Exam',
                ]);

                // Attach questions to pivot table exam_questions
                $questionIds = ExamBankQuestion::query()
                    ->where('bank', $examBank)
                    ->pluck('id')
                    ->all();

                $preExam->examQuestionBank()->sync($questionIds);
                $postExam->examQuestionBank()->sync($questionIds);
            }

            // Cluster logic
            if ($event->type === 'Cluster' && is_array($clusters)) {
                foreach ($clusters as $clusterData) {
                    $clusterToSave = $clusterData;
                    unset($clusterToSave['facilities']);

                    if (
                        isset($clusterToSave['logo']) &&
                        $clusterToSave['logo'] instanceof \Illuminate\Http\UploadedFile
                    ) {
                        $path = $clusterToSave['logo']->store('cluster-logo', 'wahems_storage');
                        $clusterToSave['logo'] = $path;
                    }
                    $cluster = $event->clusters()->create($clusterToSave);

                    if (isset($clusterData['facilities'])) {
                        $cluster->facilities()->attach($clusterData['facilities']);
                    }
                }
            }

            // Only create survey for cluster or training
            if ($event->type === 'Cluster' || $event->type === 'Training') {
                Survey::create([
                    'event_id' => $event->id,
                    'title' => $event->name,
                ]);
            }

            return back();
        });
    }


    public function toggleRegistration(Event $event, Request $request)
    {

        $event->update([
            "is_registration_active" => $request->boolean('is_registration_active')
        ]);
        return back();
    }

    public function update(Request $request, $eventId)
    {


        $event = Event::with('eventParticipants.attendances')->findOrFail($eventId);

        $oldStartDate = $event->start_at;
        $oldEndDate = $event->end_at;


        $fields = $request->validate([
            'name' => 'required|string',
            'facility_code' => 'nullable|string',
            'start_at' => 'required|string',
            'end_at' => 'required|string',
            'type' => 'required|string',
            'leader' => 'nullable|string|required_unless:type,Cluster',
            'position' => 'nullable|string|required_unless:type,Cluster',
            'logo' => 'nullable',
            'region' => 'string|required',
            'province' => 'string|required',
            'municipality' => 'string|required',
            // 'barangay' => 'string|required',
            'address' => 'string|required',
            'required_hours' => 'nullable|integer',

            // clusters
            'clusters' => 'nullable|array',
            'clusters.*.region' => 'string|required_with:clusters',
            'clusters.*.province' => 'string|required_with:clusters',
            'clusters.*.municipality' => 'string|required_with:clusters',
            // 'clusters.*.barangay' => 'string|required_with:clusters',
            'clusters.*.logo' => 'nullable',
            'clusters.*.cluster_name' => 'string|required_with:clusters',
            'clusters.*.id' => 'nullable|integer|exists:clusters,id',

            'clusters.*.facilities' => 'array|nullable|required_with:clusters',
            'clusters.*.require_signatory' => ['required', 'boolean'],
            'clusters.*.signatory' => 'nullable|string|required_if:clusters.*.require_signatory,1',
            'clusters.*.position' => 'nullable|string|required_if:clusters.*.require_signatory,1',
        ]);

        $examBank = $request->validate([
            'exam_bank' => 'required|string|in:private,lgu,specialized',
        ])['exam_bank'];


        DB::transaction(function () use ($event, $oldStartDate, $oldEndDate, $fields, $examBank, $request) {

            $exam = Exam::where('event_id', $event->id)->get();

            if ($exam) {
                foreach ($exam as $e) {
                    if ($e->exam_type === 'pre') {
                        $e->title = strtoupper($examBank) . " Pre Exam";
                    } else {
                        $e->title = strtoupper($examBank) . " Post Exam";
                    }
                    $e->bank = $examBank;
                    $e->save();

                    // ADD THIS:
                    $questionIds = ExamBankQuestion::where('bank', $examBank)->pluck('id')->all();
                    $e->examQuestionBank()->sync($questionIds);
                }
            }
            $newStartDate = $fields['start_at'];
            $newEndDate = $fields['end_at'];
            if ($oldStartDate !== $newStartDate || $oldEndDate !== $newEndDate) {
                foreach ($event->eventParticipants as $participant) {
                    $this->updateDates($participant, $newStartDate, $newEndDate);
                }
            }
            if (!empty($fields['facility_code'])) {
                $facility = Facility::where('code', $fields['facility_code'])->select('facility_name', 'code')->first();
                $fields['facility'] = $facility?->facility_name;
                EventParticipant::where('event_id', $event->id)
                    ->update(['facility_name' => $fields['facility']]);
            }


            if ($request->hasFile('logo')) {
                $fields['logo'] = $request->file('logo')->store('events-logo', 'wahems_storage');
            } else {
                unset($fields['logo']);
            }


            if (($fields['type'] ?? null) === 'Cluster') {

                // Retrieve current cluster ids
                $existingClustersIds = $event->clusters()->pluck('id')->toArray();
                // Retrieves submitted cluterids

                $submittedClusterIds = collect($fields['clusters'] ?? [])
                    ->filter(fn($c) => isset($c['id']))
                    ->map(fn($c) => $c['id'])
                    ->all();

                // Differentiate between the two
                $toBeDeleted = array_diff($existingClustersIds, $submittedClusterIds);

                foreach ($toBeDeleted as $clusterId) {
                    $isUsedByParticipants = EventParticipant::where('event_id', $event->id)
                        ->where('cluster_id', $clusterId)
                        ->exists();

                    if ($isUsedByParticipants) {
                        continue;
                    }

                    $cluster = Cluster::find($clusterId);

                    if ($cluster) {
                        $cluster->facilities()->detach();
                        $cluster->delete();
                    }
                }

                foreach (($fields['clusters'] ?? []) as $clusterData) {
                    if (!empty($clusterData['id'])) {

                        $cluster = Cluster::where('event_id', $event->id)->findOrFail($clusterData['id']);
                    } else {

                        $cluster = new Cluster();
                        $cluster->event_id = $event->id;
                    }

                    $clusterFields = $clusterData;
                    unset($clusterFields['id'], $clusterFields['facilities']);

                    if (is_string($clusterFields['logo']) && filter_var($clusterFields['logo'], FILTER_VALIDATE_URL)) {
                        unset($clusterFields['logo']);
                    } elseif ($clusterFields['logo'] instanceof \Illuminate\Http\UploadedFile) {
                        $clusterFields['logo'] = $clusterFields['logo']->store('cluster-logo', 'wahems_storage');
                    }

                    $cluster->fill($clusterFields);
                    $cluster->save();


                    if (isset($clusterData['facilities'])) {
                        $facilityIds = collect($clusterData['facilities'])
                            ->map(fn($f) => is_array($f) ? ($f['id'] ?? null) : ($f->id ?? $f))
                            ->filter()
                            ->map(fn($id) => (int) $id)
                            ->unique()
                            ->values()
                            ->all();

                        $cluster->facilities()->sync($facilityIds);
                    }
                }
            }


            unset($fields['clusters']);
            $event->fill($fields);

            if ($event->isDirty()) {
                $event->save();
            }
        });
        return redirect()->back()->with('success', 'Event updated successfully.');
    }



    public function destroy($eventId)
    {

        $event = Event::with('clusters.facilities')->findOrFail($eventId);
        $disk = Storage::disk('wahems_storage');

        if ($event->type === "Cluster") {
            foreach ($event->clusters as $cluster) {
                if ($cluster->logo && $disk->exists($cluster->logo)) {
                    $disk->delete($cluster->logo);
                }
                $cluster->facilities()->detach();
            }
        }
        if ($event->logo && $disk->exists($event->logo)) {
            $disk->delete($event->logo);
        }
        $event->delete();

        return redirect('/events')->with('success', 'Event deleted successfully');
    }


    public function updateDates($eventParticipant, $newStartAt, $newEndAt)
    {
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



        while ($newStartDate <= $newEndDate) {
            $existingAttendance = $eventParticipant->attendances()
                ->where('date_on', $newStartDate)
                ->first();

            if (!$existingAttendance) {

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


    public function export($eventId)
    {

        $event = Event::select('name')->findOrFail($eventId);
        return Excel::download(new EventExport((int) $eventId), $event->name . '.xlsx');
    }

    public function show(Request $request, $eventId)
    {
        $search = $request->get('search');
        $event = Event::with([
            'eventParticipants',
            'clusters.facilities',
            'exams'
        ])->findOrFail($eventId);
        $hasExam = Exam::where('event_id', $eventId)->exists();
        $exams = Exam::where('event_id', $eventId)->get();

        $eventParticipants = $event->eventParticipants()
            ->with(['participant', 'attendances'])
            ->when($search, function ($q) use ($search) {
                $q->whereHas('participant', function ($query) use ($search) {
                    $query->where(function ($q2) use ($search) {
                        $q2->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
                });
            })
            ->orderByDesc('created_at')
            ->paginate(5)
            ->withQueryString();

        $eventArray = $event->toArray();

        $eventArray['logo'] = $event->logo();


        if ($event->type === "Cluster") {
            $eventArray['clusters'] = $event->clusters->map(function ($cluster) {
                $clusterArray = $cluster->toArray();

                if ($cluster->logo) {
                    if (Str::startsWith($cluster->logo, ['http://', 'https://'])) {
                        $clusterArray['logo'] = $cluster->logo;
                    } else {
                        /** @var \Illuminate\Filesystem\AwsS3V3Adapter $disk */
                        $disk = Storage::disk('wahems_storage');
                        $clusterArray['logo'] = $disk->url($cluster->logo);
                    }
                } else {
                    $clusterArray['logo'] = null;
                }

                return $clusterArray;
            })->values()->all();
        }

        return Inertia::render("SpecificEvents", [
            "event" => $eventArray,
            "filters" => [
                "search" => $search,
            ],
            "eventParticipants" => $eventParticipants,
            "hasExam" => $hasExam,
            "exams" => $exams,
        ]);
    }
}
