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
        Schema::table('cluster_facility', function (Blueprint $table) {
            $table->foreign(['cluster_id'], 'fk_cf_cluster')->references(['id'])->on('clusters')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['facility_id'], 'fk_cf_facility')->references(['id'])->on('facilities')->onUpdate('no action')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cluster_facility', function (Blueprint $table) {
            $table->dropForeign('fk_cf_cluster');
            $table->dropForeign('fk_cf_facility');
        });
    }
};
