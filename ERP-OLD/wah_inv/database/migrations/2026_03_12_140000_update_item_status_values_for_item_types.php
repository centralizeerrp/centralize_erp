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
        // Allow both old and new values during data migration to prevent enum truncation errors.
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'Disposed', 'Returned', 'Donated', 'Stock', 'For Repair', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");

        // Normalize existing statuses before tightening enum options.
        DB::table('items')->where('status', 'Not Working')->update(['status' => 'For Repair']);
        DB::table('items')->where('status', 'Donated')->update(['status' => 'For Donation']);
        DB::table('items')->where('status', 'Disposed')->update(['status' => 'For Disposal']);
        DB::table('items')->where('status', 'Returned')->update(['status' => 'For Repair']);

        // Convert legacy stock statuses to the new stock statuses.
        DB::table('items')->where('status', 'Stock')->where('quantity', '>', 0)->update(['status' => 'In Stock']);
        DB::table('items')->where('status', 'Stock')->where('quantity', '<=', 0)->update(['status' => 'Out of Stock']);

        // Enforce stock statuses for consumables.
        DB::table('items')->where('consumable', 1)->where('quantity', '>', 0)->update(['status' => 'In Stock']);
        DB::table('items')->where('consumable', 1)->where('quantity', '<=', 0)->update(['status' => 'Out of Stock']);

        // Enforce default non-consumable/non-requestable status where needed.
        DB::table('items')
            ->whereIn('consumable', [0, 2])
            ->whereIn('status', ['In Stock', 'Out of Stock'])
            ->update(['status' => 'Working']);

        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'For Repair', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock', 'Returned', 'Disposed', 'Donated') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Allow both old and new values during rollback conversion.
        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'Disposed', 'Returned', 'Donated', 'Stock', 'For Repair', 'For Donation', 'For Disposal', 'In Stock', 'Out of Stock') NOT NULL");

        DB::table('items')->where('status', 'For Repair')->update(['status' => 'Not Working']);
        DB::table('items')->where('status', 'For Donation')->update(['status' => 'Donated']);
        DB::table('items')->where('status', 'For Disposal')->update(['status' => 'Disposed']);
        DB::table('items')->where('status', 'In Stock')->update(['status' => 'Stock']);
        DB::table('items')->where('status', 'Out of Stock')->update(['status' => 'Stock']);

        DB::statement("ALTER TABLE items MODIFY COLUMN status ENUM('Working', 'Not Working', 'Disposed', 'Returned', 'Donated', 'Stock') NOT NULL");
    }
};
