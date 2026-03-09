<?php

namespace App\Http\Controllers;

use App\Mail\MedTechCertificateMail;
use App\Models\Barangay;
use App\Models\Cluster;
use App\Models\ClustersFacility;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Facility;
use App\Models\Municipality;
use App\Models\Participant;
use App\Models\Province;
use App\Models\Region;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Spatie\Browsershot\Browsershot;


class CertificatesController extends Controller
{
    public function index(Request $request)
    {
        $today = now();

        // NEW: get search from query string (?search=...)
        $search = trim((string) $request->query('search', ''));

        $events = Event::with([
                'eventParticipants',
                'eventRegion',       // event_region in React
                'eventProvince',     // event_province in React
                'eventMunicipality', // event_municipality in React
                'eventBarangay'      // event_barangay in React
            ])
            ->where('end_at', '>', $today)
            // NEW: search across ALL events (server-side), not just visible page
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($qq) use ($search) {
                    $qq->where('name', 'like', "%{$search}%")
                       ->orWhere('type', 'like', "%{$search}%");
                });
            })
            ->orderBy('end_at', 'desc')
            ->paginate(10)
            // NEW: keep search term while paginating
            ->withQueryString();

        return Inertia::render("Certificates", [
            "events" => $events,
            // NEW: send filters back so input stays filled after navigation/refresh
            "filters" => [
                "search" => $search,
            ],
        ]);
    }

 public function getParticipants($eventId)
{
    try {
        $event = Event::findOrFail($eventId);
        $eventFacID= $event->facilityCode->id ?? null;

        if ($event->type == "Cluster") {
            $event->load('participants');
            

            // Iterate through the participants and append the custom data
         $event->participants->map(function ($participant) {
    if ($participant->pivot && $participant->pivot->cluster_id) {
        $clusterId = $participant->pivot->cluster_id;
        $eventParticipant = EventParticipant::where('participant_id', $participant->id)
            ->where('event_id', $participant->pivot->event_id)
            ->first();

        // 1. Fetch Cluster details (Name and Logo)
        $cluster = Cluster::find($clusterId);
        $participant->cluster_name = $cluster?->cluster_name;
        $participant->cluster_logo = $cluster?->logo;

        // 2. Setup variables for Facility search
        $targetFacilityName = $eventParticipant->facility_name ?? 'Unknown Facility';
        $foundFacilityId = null;

        // 3. Get all facility IDs associated with this specific cluster
        $clusterFacilityIds = ClustersFacility::where('cluster_id', $clusterId)
            ->pluck('facility_id')
            ->toArray();

        // 4. Find the Facility ID that matches the participant's facility name
        if (!empty($clusterFacilityIds)) {
            // Optimization: Fetch all matching facilities in one query
            $matchingFacility = Facility::whereIn('id', $clusterFacilityIds)
                ->where('facility_name', $targetFacilityName)
                ->first();

            if ($matchingFacility) {
                $foundFacilityId = $matchingFacility->id;
            }
        }

        // 5. Attach the Facility ID to the participant object
        $participant->facility_id = $foundFacilityId;
        $participant->facility_name = $targetFacilityName;
    }

    return $participant;
});
        } else {
            $event->load('participants');
            $event->facility_id = $eventFacID;
        }

        return response()->json($event);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
}

    public function showMedTechCertificate($participantId, $event_id, Request $request)
    {
        $event = Event::findOrFail($event_id);

        $accreditationCode = $request->query('accred_code', '');

        $fac_id = Facility::where('code', $event->facility_code)->first()->id ?? null;

        $topicsJson = $request->query('topics');
        $selectedTopics = $topicsJson ? json_decode(urldecode($topicsJson), true) : [];

        $includeWAHSignatories = $request->query('include_wah_signatories') === 'true';
        $download = $request->query('download') === 'true';

        $logo = Event::where('id', $event_id)->first()->logo ?? null;

        if ($event->type == 'Cluster') {
            $event_participant = EventParticipant::where('participant_id', $participantId)
                ->where('event_id', $event_id)
                ->first();

            $cluster_id = $event_participant->cluster_id ?? null;

            $logo = Cluster::where('id', $cluster_id)->first()->logo ?? null;

            $facility_name = $event_participant->facility_name ?? 'Unknown Facility';

            $cluster_facility_id = ClustersFacility::where('cluster_id', $event_participant->cluster_id)
                ->get()
                ->pluck('facility_id')
                ->toArray();

            foreach ($cluster_facility_id as $facility_id) {
                $facName = Facility::where('id', $facility_id)->first()->facility_name ?? 'Unknown Facility';
                if ($facName === $facility_name) {
                    $fac_id = $facility_id;
                    break;
                }
            }
        }

        $isCPD = Participant::where('id', $participantId)->where('cpd', true)->exists();
        $cpdCode = $request->query('cpd_code', '');

        $totalHours = EventParticipant::where('participant_id', $participantId)
            ->where('event_id', $event_id)
            ->first()
            ->total_hours_attended ?? 0;

        $participant = Participant::with(['events' => function ($query) use ($event_id) {
            $query->where('events.id', $event_id);
        }, 'events.facilityCode'])
            ->findOrFail($participantId);

        $eventData = $participant->events->first();

        if (!$eventData) {
            return back()->with('error', 'Participant is not registered for this specific event.');
        }

        $region = Region::where('psgc_10_digit_code', $eventData->region)->first()->name ?? 'Unknown Region';
        $province = Province::where('psgc_10_digit_code', $eventData->province)->first()->name ?? 'Unknown Province';
        $municipality = Municipality::where('psgc_10_digit_code', $eventData->municipality)->first()->name ?? 'Unknown Municipality';
        $barangay = Barangay::where('psgc_10_digit_code', $eventData->barangay)->first()->name ?? 'Unknown Barangay';

        $payload = [
            'data' => $participant,
            'eventData' => $eventData,
            'region' => $region,
            'province' => $province,
            'municipality' => $municipality,
            'barangay' => $barangay,
            'isCPD' => $isCPD,
            'cpdCode' => $cpdCode,
            'totalHours' => $totalHours,
            'fac_id' => $fac_id,
            'selectedTopics' => $selectedTopics,
            'accreditationCode' => $accreditationCode,
            'includeWAHSignatories' => $includeWAHSignatories,
            'download' => $download,
            'logo' => $logo,
        ];

        // --- PDF DOWNLOAD LOGIC (Browsershot::html) ---
        if ($download) {
            $html = inertia()->render('certificateTemps/MedTechCert', [
                'data' => $participant,
                'eventData' => $eventData,
                'region' => $region,
                'province' => $province,
                'municipality' => $municipality,
                'barangay' => $barangay,
                'isCPD' => $isCPD,
                'cpdCode' => $cpdCode,
                'totalHours' => $totalHours,
                'fac_id' => $fac_id,
                'selectedTopics' => $selectedTopics,
                'accreditationCode' => $accreditationCode,
                'includeWAHSignatories' => $includeWAHSignatories,
                'logo' => $logo,
            ])->toResponse(request())->getContent();

            return response()->streamDownload(function () use ($html) {
                echo Browsershot::html($html)
                    ->setChromePath('C:\Program Files (x86)\Google\Chrome\Application\chrome.exe')
                    ->showBackground()
                    ->format('Legal')
                    ->landscape(false)
                    ->pdf();
            }, "Certificate_{$participant->id}.pdf");
        }

        // --- PREVIEW (INERTIA) LOGIC ---
        return Inertia::render('certificateTemps/medTechCert', $payload);
    }

    /**
     * OLD (can keep as fallback): Generates PDF by visiting the certificate URL via headless Chrome.
     * This is slower and can time out on Inertia pages.
     */
    public function emailMedTechCertificate(Request $request)
    {
        $validated = $request->validate([
            'participant_id' => ['required', 'integer'],
            'event_id' => ['required', 'integer'],

            'cpd' => ['required', 'boolean'],
            'cpd_code' => ['nullable', 'string'],

            'topics' => ['nullable', 'array'],
            'topics.*' => ['string'],

            'accred_code' => ['nullable', 'string'],
            'include_wah_signatories' => ['nullable', 'boolean'],
        ]);

        $participantId = (int) $validated['participant_id'];
        $eventId = (int) $validated['event_id'];

        $isCPD = (bool) $validated['cpd'];
        $cpdCode = (string) ($validated['cpd_code'] ?? '0');
        $selectedTopics = $validated['topics'] ?? [];
        $accreditationCode = (string) ($validated['accred_code'] ?? '');
        $includeWAHSignatories = (bool) ($validated['include_wah_signatories'] ?? false);

        $participant = Participant::findOrFail($participantId);
        $to = $participant->email ?? null;

        if (!$to) {
            return response()->json([
                'message' => 'Participant has no email address on record.',
            ], 422);
        }

        // Helps node resolve local puppeteer
        putenv('NODE_PATH=' . base_path('node_modules'));

        $url = url("/certificates/{$participantId}/{$eventId}") . '?' . http_build_query([
            'cpd' => $isCPD ? 'true' : 'false',
            'cpd_code' => $cpdCode,
            'topics' => json_encode($selectedTopics),
            'accred_code' => $accreditationCode,
            'include_wah_signatories' => $includeWAHSignatories ? 'true' : 'false',
            'download' => 'false',
        ]);

        $node = 'C:\\Program Files\\nodejs\\node.exe';
        $chrome = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';

        $readySelector = '#certificate-root';

        try {
            set_time_limit(300);

            $pdfBinary = Browsershot::url($url)
                ->setNodeBinary($node)
                ->setChromePath($chrome)
                ->setOption('args', [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-gpu',
                ])
                ->showBackground()
                ->format('Legal')
                ->landscape(false)
                ->timeout(300)
                ->setDelay(1000)
                ->waitForFunction("document.querySelector(" . json_encode($readySelector) . ") !== null")
                ->pdf();

            $filename = "Certificate_{$participantId}_" . Str::slug($participant->last_name ?? 'participant') . ".pdf";
            $event = Event::findOrFail($eventId);

            Mail::to($to)->send(new MedTechCertificateMail(
                participant: $participant,
                event: $event,
                pdfBinary: $pdfBinary,
                filename: $filename
            ));

            return response()->json([
                'message' => 'Email sent successfully.',
            ]);
        } catch (\Throwable $e) {
            Log::error('emailMedTechCertificate failed', [
                'error' => $e->getMessage(),
                'url_used' => $url,
                'node' => $node,
                'chrome' => $chrome,
            ]);

            return response()->json([
                'message' => $e->getMessage(),
                'error' => $e->getMessage(),
                'url_used' => $url,
                'node' => $node,
                'chrome' => $chrome,
            ], 500);
        }
    }

    /**
     * NEW (recommended): Accepts an uploaded PDF generated in the browser (React-PDF)
     * and emails it to the participant. No Browsershot needed => avoids timeouts.
     *
     * POST /certificates/email-upload (multipart/form-data)
     * Fields:
     * - participant_id (int)
     * - event_id (int)
     * - certificate_pdf (file, pdf)
     */
    public function emailMedTechCertificateUpload(Request $request)
    {
        set_time_limit(120);

        $validated = $request->validate([
            'participant_id' => ['required', 'integer'],
            'event_id' => ['required', 'integer'],
            'certificate_pdf' => ['required', 'file', 'mimes:pdf', 'max:20480'], // 20MB
        ]);

        $participantId = (int) $validated['participant_id'];
        $eventId = (int) $validated['event_id'];

        $participant = Participant::findOrFail($participantId);
        $event = Event::findOrFail($eventId);

        $to = $participant->email ?? null;
        if (!$to) {
            return response()->json([
                'message' => 'Participant has no email address on record.',
            ], 422);
        }

        $pdfFile = $request->file('certificate_pdf');

        if (!$pdfFile || !$pdfFile->isValid()) {
            return response()->json([
                'message' => 'Uploaded PDF is missing or invalid.',
            ], 422);
        }

        $pdfBinary = file_get_contents($pdfFile->getRealPath());
        $filename = $pdfFile->getClientOriginalName() ?: "Certificate_{$participantId}.pdf";

        Mail::to($to)->send(new MedTechCertificateMail(
            participant: $participant,
            event: $event,
            pdfBinary: $pdfBinary,
            filename: $filename
        ));

        return response()->json([
            'message' => 'Email sent successfully.',
        ]);
    }
}