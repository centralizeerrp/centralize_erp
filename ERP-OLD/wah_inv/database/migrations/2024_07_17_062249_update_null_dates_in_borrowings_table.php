<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        if (Schema::hasTable('borrowings')) {
            DB::table('borrowings')->whereNull('date')->update(['date' => DB::raw('created_at')]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        // This is a data migration, so we don't need a down method
    }
};
