<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private string $backupTable = 'items_type_consumable_backup';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('items')) {
            return;
        }

        $hasConsumable = Schema::hasColumn('items', 'consumable');
        $hasItemType = Schema::hasColumn('items', 'item_type');

        if (!$hasConsumable && !$hasItemType) {
            return;
        }

        if (!Schema::hasTable($this->backupTable)) {
            Schema::create($this->backupTable, function (Blueprint $table): void {
                $table->unsignedBigInteger('item_id')->primary();
                $table->boolean('consumable')->nullable();
                $table->string('item_type')->nullable();
                $table->timestamps();
            });
        }

        DB::table($this->backupTable)->truncate();

        $now = now();
        $select = DB::table('items')->selectRaw(
            'id as item_id, '
            . ($hasConsumable ? 'consumable' : 'NULL') . ' as consumable, '
            . ($hasItemType ? 'item_type' : 'NULL') . ' as item_type, '
            . '? as created_at, ? as updated_at',
            [$now, $now]
        );

        DB::table($this->backupTable)->insertUsing(
            ['item_id', 'consumable', 'item_type', 'created_at', 'updated_at'],
            $select
        );

        if ($hasConsumable) {
            DB::table('items')->update(['consumable' => 1]);
        }

        if ($hasItemType) {
            DB::table('items')->update(['item_type' => 'consumable']);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!Schema::hasTable('items') || !Schema::hasTable($this->backupTable)) {
            return;
        }

        $hasConsumable = Schema::hasColumn('items', 'consumable');
        $hasItemType = Schema::hasColumn('items', 'item_type');

        if (!$hasConsumable && !$hasItemType) {
            Schema::dropIfExists($this->backupTable);
            return;
        }

        DB::table($this->backupTable)
            ->orderBy('item_id')
            ->chunkById(500, function ($rows) use ($hasConsumable, $hasItemType): void {
                foreach ($rows as $row) {
                    $payload = [];

                    if ($hasConsumable) {
                        $payload['consumable'] = $row->consumable;
                    }

                    if ($hasItemType) {
                        $payload['item_type'] = $row->item_type;
                    }

                    if (!empty($payload)) {
                        DB::table('items')
                            ->where('id', $row->item_id)
                            ->update($payload);
                    }
                }
            }, 'item_id');

        Schema::dropIfExists($this->backupTable);
    }
};
