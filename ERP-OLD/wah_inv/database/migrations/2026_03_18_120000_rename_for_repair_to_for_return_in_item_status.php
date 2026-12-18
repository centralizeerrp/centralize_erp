<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'For Repair', 'For Return', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");

        DB::table('items')->where('status', 'For Repair')->update(['status' => 'For Return']);

        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'For Return', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");
    }

    public function down(): void
    {
        DB::table('items')->where('status', 'For Return')->update(['status' => 'For Repair']);

        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'For Repair', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");
    }
};
