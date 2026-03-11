<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('event_participant_answers', function (Blueprint $table) {
            $table->foreign(['question_id'])->references(['id'])->on('questions')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['question_option_id'])->references(['id'])->on('survey_question_options')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['survey_submission_id'])->references(['id'])->on('survey_submissions')->onUpdate('no action')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('event_participant_answers', function (Blueprint $table) {
            $table->dropForeign('event_participant_answers_question_id_foreign');
            $table->dropForeign('event_participant_answers_question_option_id_foreign');
            $table->dropForeign('event_participant_answers_survey_submission_id_foreign');
        });
    }
};
