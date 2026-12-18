<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private string $backupTable = 'assigned_items_return_date_backup';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('assigned_items') || !Schema::hasColumn('assigned_items', 'return_date')) {
            return;
        }

        if (!Schema::hasTable($this->backupTable)) {
            Schema::create($this->backupTable, function (Blueprint $table): void {
                $table->unsignedBigInteger('assigned_item_id')->primary();
                $table->timestamp('previous_return_date')->nullable();
                $table->timestamps();
            });
        }

        DB::table($this->backupTable)->truncate();

        $now = now();

        DB::table($this->backupTable)->insertUsing(
            ['assigned_item_id', 'previous_return_date', 'created_at', 'updated_at'],
            DB::table('assigned_items')
                ->whereNull('return_date')
                ->selectRaw('id, return_date, ?, ?', [$now, $now])
        );

        DB::table('assigned_items')
            ->whereNull('return_date')
            ->update([
                'return_date' => $now,
                'updated_at' => $now,
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!Schema::hasTable('assigned_items') || !Schema::hasColumn('assigned_items', 'return_date')) {
            return;
        }

        if (!Schema::hasTable($this->backupTable)) {
            return;
        }

        DB::table($this->backupTable)
            ->orderBy('assigned_item_id')
            ->chunkById(500, function ($rows): void {
                foreach ($rows as $row) {
                    DB::table('assigned_items')
                        ->where('id', $row->assigned_item_id)
                        ->update(['return_date' => $row->previous_return_date]);
                }
            }, 'assigned_item_id');

        Schema::dropIfExists($this->backupTable);
    }
};
