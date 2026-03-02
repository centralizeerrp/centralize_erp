<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SurveySubmission extends Model
{

    protected $table = "survey_submissions";
    protected $fillable = [
        "submitted_at",
        "event_participants_id",
        "submitted_at"
    ];



    public function eventParticipant()
    {
        return $this->belongsTo(EventParticipant::class, "event_participants_id", "id");
    }
    public function questionAnswers(): HasMany
    {
        return $this->hasMany(QuestionAnswer::class, "survey_submission_id", "id");
    }
}
