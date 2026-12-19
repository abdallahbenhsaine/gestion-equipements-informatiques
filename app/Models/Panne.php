<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Panne extends Model
{
    use LogsActivity;
    protected $fillable = [
        'equipement_id', 'declarant_id', 'technicien_id', 'titre', 'description',
        'priorite', 'statut', 'date_declaration', 'date_resolution',
    ];

    protected function casts(): array
    {
        return [
            'date_declaration' => 'datetime',
            'date_resolution' => 'datetime',
        ];
    }

    public function equipement()
    {
        return $this->belongsTo(Equipement::class)->withTrashed();
    }

    // Smiya dyal la relation ≠ smiya dyal la colonne → khass n7eddo la clé étrangère
    public function declarant()
    {
        return $this->belongsTo(User::class, 'declarant_id');
    }

    public function technicien()
    {
        return $this->belongsTo(User::class, 'technicien_id');
    }

    public function interventions()
    {
        return $this->hasMany(Intervention::class);
    }
}