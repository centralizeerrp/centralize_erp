<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Question;
use App\Models\Survey;
use App\Models\SurveySubmission;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SurveyResultController extends Controller
{
    public function show(Survey $survey, SurveySubmission $submission)
    {


        $userAnswers = $submission->eventParticipantAnswers->select('id', 'question_id', 'question_option_id', "text_answer")->toArray();

        $participant = $submission->eventParticipant->participant;

        $questions = Question::with('surveyQuestionOptions')->get()->groupBy('category');

        return Inertia::render("survey/SpecificSubmission", ["questions" => $questions, "userAnswers" => $userAnswers, "participant" => $participant]);
    }
}
