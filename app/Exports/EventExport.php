<?php

namespace App\Exports;

use App\Models\Cluster;
use App\Models\Event;
use App\Models\EventParticipant;
use Maatwebsite\Excel\Concerns\FromCollection;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class EventExport implements FromCollection, WithHeadings, WithMapping
{
    public function __construct(private int $eventId) {}

    public function collection(): Collection
    {
        $eventParticipant =  EventParticipant::select('id', 'participant_id', 'event_id', 'total_hours_attended', 'facility_name')->with([
            "participant"
        ])->where('event_id', $this->eventId)->get();
        return $eventParticipant;
    }

    public function headings(): array
    {
        return [
            "Participant ID",
            "first_name",
            "middle_initial",
            "last_name",
            "suffix",
            "age",
            "designation",
            "mobile_number",
            "email",
            "gender",
            "total_hours_attended",
            "facility_name",
            "Licensed No.",
            "License Expiry Date",
        ];
    }


    public function map(mixed $row): array
    {
        $expiry = $row->participant?->expiry_date;

        return [
            $row->participant?->id,
            $row->participant?->first_name,
            $row->participant?->middle_initial,
            $row->participant?->last_name,
            $row->participant?->suffix,
            $row->participant?->age,
            $row->participant?->designation,
            $row->participant?->mobile_number,
            $row->participant?->email,
            $row->participant?->gender,
            $row->total_hours_attended,
            $row->facility_name,
            $row->participant?->prc_license,
            $expiry ? Carbon::parse($expiry)->format('d/m/Y') : null,
        ];
    }
}
