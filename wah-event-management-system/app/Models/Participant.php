<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Participant extends Model
{
    use HasFactory;

    protected $table = 'participants'; // Set the table name
    protected $FullName = '';

    protected $fillable = [
        'first_name',
        'middle_initial',
        'last_name',
        'suffix',
        'designation',
        'age',
        'email',
        'gender',
        'mobile_number',
    ];

    public function getFullNameAttribute()
    {
        return "{$this->first_name} {$this->middle_initial} {$this->last_name} {$this->suffix}";
    }


    public function eventParticipants()
    {
        return $this->hasMany(EventParticipant::class);
    }

    public function attendances()
    {
        return $this->hasManyThrough(Attendance::class, EventParticipant::class, 'participant_id', 'id');
    }

}
