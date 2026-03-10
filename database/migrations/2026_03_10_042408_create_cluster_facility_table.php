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
        Schema::create('cluster_facility', function (Blueprint $table) {
            $table->unsignedBigInteger('cluster_id');
            $table->unsignedBigInteger('facility_id')->index('fk_cf_facility');

            $table->primary(['cluster_id', 'facility_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cluster_facility');
    }
};
