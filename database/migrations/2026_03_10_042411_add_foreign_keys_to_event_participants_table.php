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
        Schema::table('event_participants', function (Blueprint $table) {
            $table->foreign(['event_id'])->references(['id'])->on('events')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['participant_id'])->references(['id'])->on('participants')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['cluster_id'], 'fk_event_participants_cluster')->references(['id'])->on('clusters')->onUpdate('cascade')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('event_participants', function (Blueprint $table) {
            $table->dropForeign('event_participants_event_id_foreign');
            $table->dropForeign('event_participants_participant_id_foreign');
            $table->dropForeign('fk_event_participants_cluster');
        });
    }
};
