<?php

namespace App\Http\Controllers;

use App\Exports\EventExamRecordsExport;
use App\Models\Event;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ExamResultController extends Controller
{
    public function index()
    {
        // Events that have BOTH pre and post exams
        $events = Event::query()
            ->whereHas('exams', fn ($q) => $q->where('exam_type', 'pre'))
            ->whereHas('exams', fn ($q) => $q->where('exam_type', 'post'))
            ->with([
                // load both exams
                'exams' => fn ($q) => $q->whereIn('exam_type', ['pre', 'post'])
                    ->select(['id', 'event_id', 'exam_type', 'title', 'bank','isActive']),

                // load attempts -> eventParticipant
                'exams.attempts' => fn ($q) => $q->select([
                    'id', 'exam_id', 'participant_id', 'score', 'submitted_at'
                ]),

                // ExamAttempt::participant is EventParticipant (because attempt.participant_id points to event_participants.id)
                'exams.attempts.participant' => fn ($q) => $q->select([
                    'id',
                    'event_id',
                    'participant_id',
                    'attendance_code',
                ]),

                // EventParticipant -> participant (your "participants" table)
                'exams.attempts.participant.participant' => fn ($q) => $q->select([
                    'id',
                    'first_name',
                    'middle_initial',
                    'last_name',
                    'suffix',
                    'designation',
                    'email',
                ]),

                // answers + related choice/question + all choices for marking correct/wrong
                'exams.attempts.answers:id,attempt_id,question_id,selected_choice_id',
                'exams.attempts.answers.selectedChoice:id,question_id,choice_text,is_correct',
                'exams.attempts.answers.question:id,question_text',
                'exams.attempts.answers.question.choices:id,question_id,choice_text,is_correct',
            ])
            ->select(['id', 'name', 'start_at', 'end_at'])
            ->orderByDesc('id')
            ->paginate(6);

                
        return Inertia::render('ExamResult', [
            'events' => $events,
        ]);
    }

    // NEW: download an Excel for one event
    public function exportEvent(int $eventId)
    {
        // optional: authorization check here
        $event = Event::select(['id', 'name'])->findOrFail($eventId);

        $safe = preg_replace('/[\\\\\/:*?"<>|]+/', '-', $event->name);
        $fileName = "exam-records-event-{$event->id}-{$safe}.xlsx";

        return Excel::download(new EventExamRecordsExport($event->id), $fileName);
    }
}