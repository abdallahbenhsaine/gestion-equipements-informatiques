<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Localisation extends Model
{
    protected $fillable = ['batiment', 'etage', 'bureau'];

    public function equipements()
    {
        return $this->hasMany(Equipement::class);
    }
}