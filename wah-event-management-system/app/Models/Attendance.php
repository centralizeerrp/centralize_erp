<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasFactory;
    
    protected $table = 'attendance'; // Set the table name
    protected $status = '';

    protected $fillable = ['event_participants_id', 'date_on', 'hasAttended', 'hours_attended'];

    public function eventParticipant()
    {
        return $this->belongsTo(EventParticipant::class);
    }

    // Accessor to calculate the event status
    public function getStatusAttribute()
    {
        $currentDate = now()->format('Y-m-d');
    
        if ($this->hasAttended && $this->hours_attended >= 8) {
            $status = 'Complete';
        } elseif ($this->hasAttended && $this->hours_attended < 8){
            $status = 'Incomplete';
        } elseif (!$this->hasAttended && $currentDate < $this->date_on) {
            $status = 'Pending';
        } else {
            $status = 'Not Attended';
        }
        return $status;
    }
}
