<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'email', 'position'];

    /**
     * Get the borrowed items for the employee.
     */
    public function borrowedItems()
    {
        return $this->hasMany(BorrowedItem::class);
    }

    /**
     * Get the currently borrowed items (not returned) for the employee.
     */
    public function currentBorrowedItems()
    {
        return $this->hasMany(BorrowedItem::class)->whereNull('return_date');
    }

    /**
     * Scope a query to only include employees with borrowed items.
     */
    public function scopeWithBorrowedItems($query)
    {
        return $query->has('borrowedItems');
    }

    /**
     * Get the full name of the employee.
     */
    public function getFullNameAttribute()
    {
        return "{$this->name}";
    }
}