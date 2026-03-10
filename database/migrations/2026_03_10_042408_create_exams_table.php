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
        Schema::create('exams', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('event_id')->index('idx_exams_event_id');
            $table->enum('exam_type', ['pre', 'post']);
            $table->enum('bank', ['private', 'lgu', 'specialized'])->index('idx_exams_bank');
            $table->string('title');
            $table->timestamps();

            $table->unique(['event_id', 'exam_type'], 'uniq_event_exam_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exams');
    }
};
