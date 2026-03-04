<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\EventParticipantAnswer;
use App\Models\Question;
use App\Models\Survey;
use App\Models\SurveySubmission;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class SurveyController extends Controller
{
    public function index()
    {

        $surveys = Survey::has('event')->latest()->paginate(10);
        return Inertia::render("Survey", [
            "surveys" => $surveys
        ]);
    }
    public function show(Event $event, Survey $survey)
    {
        // Check if there is a verified participant, session came from verification
        $eventParticipantId = session("event_participant_id");
        if (!$eventParticipantId) {
            // Return if not
            return redirect()->route("verification.show", [
                "event" => $event->id,
                "survey" => $survey->id,
            ]);
        }

        $questions = Question::with('surveyQuestionOptions')->get()->groupBy('category');;
        return Inertia::render("survey/AnswerSurvey", ["questions" => $questions, "event" => $event->id, "survey" => $survey->id]);
    }

    public function update(Survey $survey, Request $request)
    {

        $survey->update([
            'is_active' => $request->boolean('is_active')
        ]);
        return back();
    }

    public function create(Request $request, Event $event, Survey $survey)
    {

        // Gets all the answer where [questionId => value]
        $fields = $request->validate([
            "answers" => "array|required",
        ]);


        // Retrieve the eventparticipantId
        $eventParticipantId = session("event_participant_id");


        // Put in transac so all or nothing
        DB::transaction(function () use ($eventParticipantId, $request, $fields, $survey) {
            $surveySubmit =   SurveySubmission::create(["survey_id" => $survey->id, "event_participants_id" => $eventParticipantId, "submitted_at" => Carbon::now()]);

            // Rerieves answer form fields and make the KEY as questionid 
            foreach ($fields['answers'] as $questionId => $value) {

                // If value is number, will make text_answer as null since it is either a rating or a choice
                if (is_int($value)) {
                    EventParticipantAnswer::create(["survey_submission_id" => $surveySubmit->id, "question_id" => $questionId, "question_option_id" => $value, "text_answer" => null]);
                } else {

                    // If not, store text
                    EventParticipantAnswer::create(["survey_submission_id" => $surveySubmit->id, "question_id" => $questionId, "question_option_id" => null, "text_answer" => $value]);
                }
            }
        });

        // After submission, clear the event_participant_id on session
        session()->forget('event_participant_id');
        return redirect()->route('survey.finished', [
            'event' => $event->id,
            'survey' => $survey->id

        ]);
    }

    public function finished(Event $event, Survey $survey)
    {

        return Inertia::render('survey/FinishedAnswer', [
            "event" => $event->id,
            "survey" => $survey->id,
        ]);
    }

    public function showQr($eventId, $surveyId)
    {
        return Inertia::render("survey/SurveyQr", [
            "eventId" => $eventId,
            "surveyId" => $surveyId
        ]);
    }

    public function showStatistics(Event $event, Survey $survey)
    {




        //         $questionIds = Question::all()->pluck("id")->toArray();
        // $stats = DB::table("survey_question_options")->leftJoin("event_participant_answers","survey_question_options.id" , "=", "event_participant_answers.question_option_id")->


        return Inertia::render("survey/SurveyStatistics", [
            "event" => $event->id,
            "survey" => $survey->id
        ]);
    }
}
