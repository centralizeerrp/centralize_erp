<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('items')
            ->whereRaw('LOWER(name) LIKE ?', ['%wah%'])
            ->update(['category' => 'WAH Products']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // This data update is not reversible as it overwrites previous categories without tracking them.
    }
};