<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'For Return', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock', 'Returned', 'Donated', 'Disposed') NOT NULL");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'For Return', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");
    }
};
