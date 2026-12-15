<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EventParticipant extends Model
{
    use HasFactory;

    protected $fillable = ['event_id', 'participant_id', 'total_hours_attended', 'attendance_code'];
    protected $isCompleted = false;

    public function updateAttendance($startAt, $endAt)
    {
        // Get the existing attendance rows for this event participant
        $existingAttendance = $this->attendances;

        // Convert the start and end dates to DateTime objects for easier comparison
        $startDate = new \DateTime($startAt);
        $endDate = new \DateTime($endAt);

        // Loop through the existing attendance rows
        foreach ($existingAttendance as $attendance) {
            // Convert the attendance date to a DateTime object for comparison
            $attendanceDate = new \DateTime($attendance->date);

            // Check if the attendance date falls within the updated event dates
            if ($attendanceDate >= $startDate && $attendanceDate <= $endDate) {
                // The attendance date is within the updated event dates, do nothing
            } else {
                // The attendance date is outside the updated event dates, delete the attendance row
                $attendance->delete();
            }
        }

        // Loop through the days between the updated start and end dates
        $currentDate = clone $startDate;
        while ($currentDate <= $endDate) {
            // Check if an attendance row for this date already exists
            $existingAttendance = $this->attendances->where('date', $currentDate->format('Y-m-d'))->first();

            // If an attendance row does not exist for this date, create a new one
            if (!$existingAttendance) {
                $this->attendances()->create([
                    'date' => $currentDate->format('Y-m-d'),
                    // Add any other relevant data for the attendance row
                ]);
            }

            // Move to the next date
            $currentDate->add(new \DateInterval('P1D'));
        }
    }

    public function isCompletedAttribute(){

    }


    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function participant()
    {
        return $this->belongsTo(Participant::class);
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class, 'event_participants_id');
    }
    

}
