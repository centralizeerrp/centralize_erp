<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use Notifiable, HasRoles;

    protected $fillable = ['fname', 'lname', 'mname', 'suffix', 'email', 'password', 'position', 'is_approved'];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    public function borrowedItems()
    {
        return $this->hasMany(BorrowedItem::class);
    }

    public function currentBorrowedItems()
    {
        return $this->hasMany(BorrowedItem::class)->whereNull('return_date');
    }

    public function assignedItems()
    {
        return $this->hasMany(AssignedItem::class);
    }

    public function itemRequests()
    {
        return $this->hasMany(ItemRequest::class);
    }

    public function scopeWithBorrowedItems($query)
    {
        return $query->has('borrowedItems');
    }

    public function getFullNameAttribute()
    {
        return "{$this->fname} {$this->lname}";
    }
}
