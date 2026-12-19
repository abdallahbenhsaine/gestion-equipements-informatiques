<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Licence extends Model
{
    use LogsActivity;
    protected $fillable = ['logiciel', 'cle', 'nb_postes', 'date_expiration', 'fournisseur_id'];

    // cle f $hidden : ma-katl3ch f les listes JSON (sécurité)
    // n-affichiwha ghir l'admin b makeVisible('cle') f le contrôleur
    protected $hidden = ['cle'];

    protected function casts(): array
    {
        return [
            'date_expiration' => 'date',
            'nb_postes' => 'integer',
        ];
    }

    public function fournisseur()
    {
        return $this->belongsTo(Fournisseur::class);
    }

    public function equipements()
    {
        return $this->belongsToMany(Equipement::class)
                    ->withPivot('date_installation')
                    ->withTimestamps();
    }

    // Ch7al ba9i men postes : nb_postes − 3adad les équipements li fihom la licence
    public function postesDisponibles(): int
    {
        return $this->nb_postes - $this->equipements()->count();
    }
}