<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    protected $fillable = [
        'item_code',
        'name',
        'brand',
        'description',
        'quantity',
        'total_returned',
        'unit',
        'category',
        'consumable',
        'status'
    ];

    public function assignedItems()
    {
        return $this->hasMany(AssignedItem::class);
    }

    public static function boot()
    {
        parent::boot();

        static::creating(function ($item) {
            $item->item_code = self::generateItemCode();
        });
    }

    public static function generateItemCode()
    {
        $latestItem = self::latest()->first();
        $nextId = $latestItem ? intval(substr($latestItem->item_code, 3)) + 1 : 1;
        return 'ITM' . str_pad($nextId, 5, '0', STR_PAD_LEFT);
    }
}
