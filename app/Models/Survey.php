<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Survey extends Model
{


    protected $table = "surveys";
    protected $fillable = [
        "event_id",
        "description",
        "title",
        "status",
    ];


    // Survey only has one event
    public function event()
    {
        return $this->belongsTo(Event::class);
    }


    // Survet has many questions
    public function questions(): HasMany
    {
        return $this->hasMany(Question::class);
    }
}
