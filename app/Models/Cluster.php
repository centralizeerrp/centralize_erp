<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cluster extends Model

{
    protected $fillable = [
        'event_id',
        'region',
        'province',
        'municipality',
        'barangay',
        'logo',
        'cluster_name',
        'address'
    ];
    public function Event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function facilities(): BelongsToMany
    {
        return $this->belongsToMany(Facility::class, "cluster_facility", "cluster_id", "facility_id");
    }

    public function eventParticipants(): HasMany
    {
        return $this->hasMany(EventParticipant::class);
    }
}
