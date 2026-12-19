<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Affectation extends Model
{
    use LogsActivity;
    protected $fillable = [
        'equipement_id', 'user_id', 'service_id',
        'date_affectation', 'date_retour', 'etat_retour', 'observation',
    ];

    protected function casts(): array
    {
        return [
            'date_affectation' => 'date',
            'date_retour' => 'date',
        ];
    }

    // withTrashed : n-affichiw l'équipement 7ta ila kan soft-deleted (l'historique khasso yb9a kamel)
    public function equipement()
    {
        return $this->belongsTo(Equipement::class)->withTrashed();
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    // Scope : Affectation::enCours()->get() → ghir les affectations li mazal ma trej3ouch
    public function scopeEnCours($query)
    {
        return $query->whereNull('date_retour');
    }
}