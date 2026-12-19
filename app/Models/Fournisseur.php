<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Fournisseur extends Model
{
    use LogsActivity;
    protected $fillable = ['raison_sociale', 'contact', 'telephone', 'email', 'adresse'];

    public function equipements()
    {
        return $this->hasMany(Equipement::class);
    }

    public function licences()
    {
        return $this->hasMany(Licence::class);
    }
}