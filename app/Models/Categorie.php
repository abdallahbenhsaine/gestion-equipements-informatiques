<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Categorie extends Model
{
    use LogsActivity;
    
    protected $fillable = ['nom', 'description'];

    public function equipements()
    {
        return $this->hasMany(Equipement::class);
    }
}