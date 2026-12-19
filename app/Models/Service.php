<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use LogsActivity;
    protected $fillable = ['nom', 'description'];

    // Les employés li f had le service
    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function affectations()
    {
        return $this->hasMany(Affectation::class);
    }
}