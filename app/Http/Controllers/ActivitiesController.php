<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use App\Models\Activity;
use Illuminate\Support\Facades\DB;
use App\Models\ActivityParticipant;
use App\Services\GoogleService;
use Google\Service\Calendar\Event;
use Carbon\Carbon;

class ActivitiesController extends Controller
{

  public function index()
{
    $activities = Activity::with('participants')->get()->map(function ($activity) {
        return [
            'id' => $activity->id,
            'event_name' => $activity->event_name,
            'organizer_email' => $activity->organizer_email,
            'start_date' => $activity->start_date,
            'end_date' => $activity->end_date,
            'status' => $activity->status,
            'created_at' => $activity->created_at,
            'google_event_id' => $activity->google_event_id,
            'participants' => $activity->participants->map(function ($p) {
                return [
                    'name' => $p->participant_name,
                    'email' => $p->participant_email,
                ];
            }),
        ];
    });

    return Inertia::render('CalendarOfActivities', [
        'activitiess' => $activities,
    ]);
}

public function store(Request $request): \Illuminate\Http\JsonResponse
{
    $validated = $request->validate([
        'event' => 'required|string|max:255',
        'email' => 'required|email|max:255',
        'startDate' => 'required|date',
        'endDate' => 'required|date|after_or_equal:startDate',
        'status' => 'required|string|in:Sure,Not Sure,Cancelled',
        'participants' => 'required|array|min:1',
        'participants.*.name' => 'required|string|max:255',
        'participants.*.email' => 'required|string|email|max:255',
    ]);

    DB::beginTransaction();

    try {
        $activity = Activity::create([
            'event_name' => $validated['event'],
            'organizer_email' => $validated['email'],
            'start_date' => $validated['startDate'],
            'end_date' => $validated['endDate'],
            'status' => $validated['status'],
        ]);

        foreach ($validated['participants'] as $p) {
            ActivityParticipant::create([
                'activity_id' => $activity->id,
                'participant_name' => $p['name'],
                'participant_email' => $p['email'],
            ]);
        }

        $googleService = new GoogleService();
        $participantNames = collect($validated['participants'])
            ->map(fn($p) => "- {$p['name']} ({$p['email']})")
            ->implode("\n");

        try {
    $calendar = $googleService->calendar();
    $calendarId = 'c_b6cdbe39e1e0c8a8ae12f63c5a0a83676770048dab630bf1ab25b8207bf2f672@group.calendar.google.com';
    

  $event = new \Google\Service\Calendar\Event([
    'summary' => $validated['event'],
    'description' => "Participants:\n" . $participantNames,
    'start' => [
    'dateTime' => \Carbon\Carbon::parse($validated['startDate'])->setTime(9, 0)->toRfc3339String(),
    'timeZone' => 'Asia/Manila'
],
'end' => [
    'dateTime' => \Carbon\Carbon::parse($validated['endDate'])->setTime(17, 0)->toRfc3339String(),
    'timeZone' => 'Asia/Manila'
],
    'attendees' => collect($validated['participants'])->map(function($p) {
        return ['email' => $p['email']];
    })->toArray(),
    
]);

    $createdEvent = $calendar->events->insert($calendarId, $event, ['sendUpdates' => 'all']);
    
    $activity->google_event_id = $createdEvent->id;
    $activity->save();
} catch (\Throwable $googleError) {
    Log::error('Google Calendar error: ' . $googleError->getMessage());
}

     try {
    $sheetService = $googleService->sheets();
    $spreadsheetId = '1qfC2MhygDsTM9t1bsWnnSwOZQQ3OEztcn-x5qCFOPhE';
    $sheetName = 'calendarOfActivities';

    $headerRange = "{$sheetName}!A1:Z1";
    $headerResponse = $sheetService->spreadsheets_values->get($spreadsheetId, $headerRange);
    $headers = $headerResponse->getValues()[0] ?? [];

    $startDate = \Carbon\Carbon::parse($validated['startDate'])->startOfWeek(\Carbon\Carbon::MONDAY);
    $searchFull = $startDate->format('F j'); 
    $searchShort = $startDate->format('M j'); 

    $columnIndex = -1;
    foreach ($headers as $index => $headerValue) {
        if (stripos($headerValue, $searchFull) !== false || stripos($headerValue, $searchShort) !== false) {
            $columnIndex = $index;
            break;
        }
    }

    if ($columnIndex === -1) {
        throw new \Exception("No matching week span found for " . $searchFull);
    }

    $columnLetter = $this->getNameFromNumber($columnIndex);

    $colResponse = $sheetService->spreadsheets_values->get($spreadsheetId, "{$sheetName}!{$columnLetter}:{$columnLetter}");
    $existingRows = $colResponse->getValues() ?? [];
    
    $rowCount = count($existingRows);
    $targetRow = ($rowCount < 2) ? 2 : (floor($rowCount / 2) * 2) + 2;

    $range = "{$sheetName}!{$columnLetter}{$targetRow}";
    $values = [
        [$validated['event']],     
        [$participantNames]         
    ];

    $body = new \Google_Service_Sheets_ValueRange(['values' => $values]);
    $params = ['valueInputOption' => 'USER_ENTERED'];
    $sheetService->spreadsheets_values->update($spreadsheetId, $range, $body, $params);


    $colorMap = [
    'sure'      => ['red' => 0.29, 'green' => 0.53, 'blue' => 0.91], // #4a86e8
    'not sure'  => ['red' => 1.00, 'green' => 0.60, 'blue' => 0.00], // #ff9900
    'cancelled' => ['red' => 1.00, 'green' => 0.00, 'blue' => 0.00], // #FF0000
];

    $statusKey = strtolower($validated['status'] ?? '');
    $bgColor = $colorMap[$statusKey] ?? ['red' => 1, 'green' => 1, 'blue' => 1]; // Default White

    $spreadsheet = $sheetService->spreadsheets->get($spreadsheetId);
    $targetSheetId = 0;
    foreach ($spreadsheet->getSheets() as $s) {
        if ($s->getProperties()->getTitle() == $sheetName) {
            $targetSheetId = $s->getProperties()->getSheetId();
            break;
        }
    }

    $requests = [
        new \Google_Service_Sheets_Request([
            'repeatCell' => [
                'range' => [
                    'sheetId' => $targetSheetId,
                    'startRowIndex' => $targetRow - 1, // 0-indexed
                    'endRowIndex' => $targetRow + 1,   // Colors both rows in the pair
                    'startColumnIndex' => $columnIndex,
                    'endColumnIndex' => $columnIndex + 1,
                ],
                'cell' => [
                    'userEnteredFormat' => [
    'backgroundColor' => $bgColor,
    'horizontalAlignment' => 'CENTER', // Centers text horizontally
    'verticalAlignment' => 'MIDDLE',   // Centers text vertically
    'textFormat' => [
        'bold' => true,
        'foregroundColor' => ['red' => 1.0, 'green' => 1.0, 'blue' => 1.0] // Pure White Text
    ]
]
                ],
                'fields' => 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment)'
            ]
        ])
    ];

    $batchUpdateRequest = new \Google_Service_Sheets_BatchUpdateSpreadsheetRequest(['requests' => $requests]);
    $sheetService->spreadsheets->batchUpdate($spreadsheetId, $batchUpdateRequest);

} 
 catch (\Throwable $sheetError) {
    return response()->json([
        'success' => false, 
        'message' => 'Sheets Debug: ' . $sheetError->getMessage()
    ], 500);
}

        DB::commit();

        return response()->json([
            'success' => true,
            'activity' => $activity
        ], 201);

    } catch (\Throwable $e) {
        DB::rollBack();
        Log::error('Activity save error: ' . $e->getMessage(), ['stack' => $e->getTraceAsString()]);
        return response()->json(['success' => false, 'message' => 'Failed to save activity.'], 500);
    }

}
private function getNameFromNumber($num) {
    $numeric = $num % 26;
    $letter = chr(65 + $numeric);
    $num2 = intval($num / 26);
    if ($num2 > 0) {
        return $this->getNameFromNumber($num2 - 1) . $letter;
    } else {
        return $letter;
    }
}

}
