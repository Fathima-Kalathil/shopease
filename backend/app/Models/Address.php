<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Address extends Model
{
    protected $fillable = ['user_id', 'label', 'name', 'phone', 'line1', 'city', 'state', 'is_default'];

    protected $casts = [
        'is_default' => 'boolean',
    ];
}
