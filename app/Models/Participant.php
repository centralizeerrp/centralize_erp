<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Participant extends Model
{
    protected $fillable = [
        "first_name",
        "middle_initial",
        "last_name",
        "suffix",
        "designation",
        "age",
        "birthday",
        "email",
        "gender",
        "mobile_number",
        "cpd",
        "prc_license",
        "expiry_date"
    ];


    public function eventParticipant(): HasMany
    {
        return $this->hasMany(EventParticipant::class);
    }

    public function clusters()
    {
        // If the cluster_id is on the event_participant pivot table:
        return $this->belongsTo(Cluster::class, 'cluster_id');
    }

    public function events()
    {
        return $this->belongsToMany(Event::class, 'event_participants', 'participant_id', 'event_id')
            ->withPivot('registration_id')
            ->withTimestamps();
    }

    // Diko pa alam ano ginagawa neto, dito muna sha
    // public function attendances()
    // {
    //     return $this->hasManyThrough(Attendance::class, EventParticipant::class, 'participant_id', 'id');
    // }
}
