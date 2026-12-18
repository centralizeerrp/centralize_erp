<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'For Repair', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");
    }

    public function down(): void
    {
        // Move any 'Not Working' rows to 'For Repair' before removing the value
        DB::table('items')->where('status', 'Not Working')->update(['status' => 'For Repair']);
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'For Repair', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");
    }
};
