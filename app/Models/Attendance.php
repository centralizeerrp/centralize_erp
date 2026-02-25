<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{


    protected $table = "attendance";
    // DIko pa alam ano ginagawa neto
    protected $fillable = ['event_participants_id', 'date_on', 'hasAttended', 'hours_attended'];

    public function eventParticipant()
    {
        return $this->belongsTo(EventParticipant::class, 'event_participants_id');
    }
    public function attendances()
    {
        return $this->hasMany(Attendance::class, 'event_participants_id');
    }
}
