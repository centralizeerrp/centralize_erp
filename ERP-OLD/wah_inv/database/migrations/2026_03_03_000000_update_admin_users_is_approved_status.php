<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Find all users with the position 'admin' and update their is_approved status to 2
        User::where('position', 'admin')->update(['is_approved' => 1]);
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        // Revert the status for users who were admins. This is a simple rollback.
        User::where('position', 'admin')->where('is_approved', 1)->update(['is_approved' => 0]);
    }
};