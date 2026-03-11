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
        Schema::create('exam_attempt_answers', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('attempt_id')->index('idx_exam_attempt_answers_attempt_id');
            $table->unsignedBigInteger('question_id')->index('idx_exam_attempt_answers_question_id');
            $table->unsignedBigInteger('selected_choice_id')->index('idx_exam_attempt_answers_choice_id');
            $table->timestamps();

            $table->unique(['attempt_id', 'question_id'], 'uniq_attempt_question');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_attempt_answers');
    }
};
