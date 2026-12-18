<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BorrowedItem extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'item_id', 'quantity', 'borrow_date', 'return_date'];

    protected $casts = [
        'borrow_date' => 'datetime',
        'return_date' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    public function itemWithTrashed()
    {
        return $this->belongsTo(Item::class)->withTrashed();
    }

    public function getItemNameAttribute()
    {
        return $this->itemWithTrashed ? $this->itemWithTrashed->name : 'Deleted Item';
    }

    public function getItemCategoryAttribute()
    {
        return $this->itemWithTrashed ? $this->itemWithTrashed->category : 'N/A';
    }
}