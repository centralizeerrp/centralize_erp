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
        Schema::create('event_participant_answers', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->timestamps();
            $table->unsignedBigInteger('survey_submission_id')->index('event_participant_answers_survey_submission_id_foreign');
            $table->unsignedBigInteger('question_id')->index('event_participant_answers_question_id_foreign');
            $table->unsignedBigInteger('question_option_id')->nullable()->index('event_participant_answers_question_option_id_foreign');
            $table->string('text_answer')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('event_participant_answers');
    }
};
