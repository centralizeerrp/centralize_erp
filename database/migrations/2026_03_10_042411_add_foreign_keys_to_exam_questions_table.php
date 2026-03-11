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
        Schema::table('exam_questions', function (Blueprint $table) {
            $table->foreign(['exam_id'], 'fk_exam_questions_exam_id')->references(['id'])->on('exams')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['question_id'], 'fk_exam_questions_question_id')->references(['id'])->on('exams_questions')->onUpdate('no action')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exam_questions', function (Blueprint $table) {
            $table->dropForeign('fk_exam_questions_exam_id');
            $table->dropForeign('fk_exam_questions_question_id');
        });
    }
};
