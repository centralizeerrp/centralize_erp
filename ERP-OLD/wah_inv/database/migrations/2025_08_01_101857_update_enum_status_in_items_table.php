<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('items')
            ->where('status', 'In Storage')
            ->update(['status' => 'Stock']);

        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'Disposed', 'Returned', 'Donated', 'Stock' ) NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('items')
            ->where('status', 'Stock')
            ->update(['status' => 'In Storage']);

        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'Disposed', 'Returned', 'Donated', 'In Storage') NOT NULL");
    }
};
