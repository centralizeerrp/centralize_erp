<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuestionAnswer extends Model
{

    protected $table = "question_answers";
    protected $fillable = [
        "survey_submission_id",
        "question_choice_id",
        "question_id",
        "answer_text",
    ];


    public function question()
    {
        return $this->belongsTo(Question::class);
    }
    public function questionChoice()
    {
        return $this->belongsTo(QuestionChoices::class);
    }
    public function surveySubmission()
    {
        return $this->belongsTo(SurveySubmission::class);
    }
}
