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
        Schema::table('exam_attempt_answers', function (Blueprint $table) {
            $table->foreign(['attempt_id'], 'fk_exam_attempt_answers_attempt')->references(['id'])->on('exam_attempts')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['selected_choice_id'], 'fk_exam_attempt_answers_choice')->references(['id'])->on('question_choices')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['question_id'], 'fk_exam_attempt_answers_question')->references(['id'])->on('exams_questions')->onUpdate('no action')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exam_attempt_answers', function (Blueprint $table) {
            $table->dropForeign('fk_exam_attempt_answers_attempt');
            $table->dropForeign('fk_exam_attempt_answers_choice');
            $table->dropForeign('fk_exam_attempt_answers_question');
        });
    }
};
