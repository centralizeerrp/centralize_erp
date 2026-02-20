<?php

namespace App\Models;

use Faker\Provider\sv_SE\Municipality;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Province extends Model
{
    //

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    public function municipality(): HasMany
    {
        return $this->hasMany(Municipality::class);
    }
}
