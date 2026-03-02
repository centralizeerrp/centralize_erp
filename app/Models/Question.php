<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{


    protected $table = "questions";
    protected $fillable = [
        "survey_id",
        "question_text",
        "is_required",
        "render_order",
        "type"
    ];




    // Each questions belongs to specific surveys
    protected function survey()
    {
        return $this->belongsTo(Survey::class);
    }

    protected function questionChoices()
    {
        return $this->hasMany(QuestionChoices::class);
    }

    public function questionAnswers()
    {
        return $this->hasMany(QuestionAnswer::class);
    }
}
