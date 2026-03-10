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
        Schema::create('events', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('name');
            $table->string('facility_code')->nullable()->index();
            $table->date('start_at');
            $table->date('end_at');
            $table->unsignedBigInteger('user_id')->index('events_user_id_foreign');
            $table->string('type');
            $table->string('facility')->nullable();
            $table->string('code')->unique();
            $table->timestamps();
            $table->string('leader')->nullable();
            $table->string('position')->nullable();
            $table->string('region')->default('none');
            $table->string('province')->default('none');
            $table->string('municipality')->default('none');
            $table->string('barangay')->default('none');
            $table->string('address')->nullable();
            $table->string('logo')->nullable();
            $table->integer('required_hours')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
