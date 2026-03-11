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
        Schema::create('participants', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('first_name');
            $table->string('middle_initial')->nullable();
            $table->string('last_name');
            $table->string('suffix')->nullable();
            $table->string('designation');
            $table->integer('age');
            $table->string('email');
            $table->string('gender');
            $table->string('mobile_number');
            $table->timestamps();
            $table->string('facility_name')->nullable();
            $table->boolean('cpd')->nullable();
            $table->string('prc_license')->nullable();
            $table->string('expiry_date')->nullable();
            $table->date('birthday')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('participants');
    }
};
