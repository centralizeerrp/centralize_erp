<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuestionChoices extends Model
{

    protected $table = "question_choices";
    protected $fillable = [
        "question_id",
        "label",
        "value",
        "render_order"
    ];
    public function question()
    {
        return $this->belongsTo(Question::class);
    }
    public function questionAnswer()
    {
        return $this->hasMany(QuestionAnswer::class, "question_answer_id", "id");
    }
}
