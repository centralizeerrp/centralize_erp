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
        "email",
        "gender",
        "mobile_number",
    ];


    public function eventParticipant(): HasMany
    {
        return $this->hasMany(EventParticipant::class);
    }

    // Diko pa alam ano ginagawa neto, dito muna sha
    // public function attendances()
    // {
    //     return $this->hasManyThrough(Attendance::class, EventParticipant::class, 'participant_id', 'id');
    // }
}
