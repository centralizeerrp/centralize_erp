<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Event extends Model
{

    protected $fillable = [
        'code',
        'name',
        'facility_code',
        'start_at',
        'end_at',
        'user_id',
        'type',
        'facility',
        'region',
        'province',
        'municipality',
        'barangay',
        'address',
        'logo',
        'leader',
        'position',
        'required_hours',

    ];
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime:m-d-Y',
            'updated_at' => 'datetime:m-d-Y',
        ];
    }

    protected $appends = ['status'];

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



    public function eventRegion()
    {
        return $this->belongsTo(Region::class, 'region', 'psgc_10_digit_code');
    }

    public function eventProvince()
    {
        return $this->belongsTo(Province::class, 'province', 'psgc_10_digit_code');
    }

    public function eventMunicipality()
    {
        return $this->belongsTo(Municipality::class, 'municipality', 'psgc_10_digit_code');
    }

    public function eventBarangay()
    {
        return $this->belongsTo(Barangay::class, 'barangay', ownerKey: 'psgc_10_digit_code');
    }

    public function facilityCode()
    {
        return $this->belongsTo(Facility::class, 'facility_code', 'code');
    }




    public function clusters(): HasMany
    {
        return $this->hasMany(Cluster::class);
    }


    public function eventParticipants(): HasMany
    {
        return $this->hasMany(EventParticipant::class, 'event_id');
    }

    public function participants()
    {
        return $this->belongsToMany(Participant::class, 'event_participants')
            ->withPivot('cluster_id') // Safe to add
            ->withTimestamps();       // Also safe, adds created_at/updated_at
    }
    public function logo(): string | null
    {
        // if ($this->logo) {
        //     return asset('storage/' . $this->logo);
        // }
        // return null;



        // Deployment, transform path link as URL
        if (! $this->logo) {
            return null;
        }
        // Nag rred pag may inteliphesne kaya kinakbit ko to, diko alam ano gainagawa
        /** @var \Illuminate\Filesystem\AwsS3V3Adapter $disk */
        $disk = Storage::disk('wahems_storage');

        return $disk->url($this->logo);
    }

    public function survey()
    {
        return $this->hasOne(Survey::class);
    }
    public function exams()
    {
        return $this->hasMany(\App\Models\Exam::class, 'event_id', 'id');
    }
}
