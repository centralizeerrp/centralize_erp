<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $table = 'events'; // Set the table name
    protected $status = '';
    
    protected $fillable = [
        'name', 'start_at', 'end_at', 'user_id', 'type', 'facility', 'code'
    ];

    // Accessor to calculate the event status
    public function getStatusAttribute()
    {
        $currentDate = now()->format('Y-m-d');
    
        if ($currentDate < $this->start_at) {
            $status = 'Upcoming';
        } elseif ($currentDate > $this->end_at) {
            $status = 'Finished';
        } else {
            $status = 'Ongoing';
        }
        return $status;
    }
    


    // A user has many events
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
        
    public function eventParticipants()
    {
        return $this->hasMany(EventParticipant::class);
    }
    
    public function participants()
    {
        return $this->hasManyThrough(Participant::class, EventParticipant::class, 'event_id', 'id', 'id', 'participant_id');
    }

}