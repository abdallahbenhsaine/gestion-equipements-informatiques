<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Model;

class Intervention extends Model
{
    use LogsActivity;
    protected $fillable = [
        'equipement_id', 'panne_id', 'technicien_id', 'type', 'diagnostic',
        'actions', 'pieces_remplacees', 'cout', 'duree', 'date_intervention',
    ];

    protected function casts(): array
    {
        return [
            'date_intervention' => 'datetime',
            'cout' => 'decimal:2',
            'duree' => 'integer',
        ];
    }

    public function equipement()
    {
        return $this->belongsTo(Equipement::class)->withTrashed();
    }

    public function panne()
    {
        return $this->belongsTo(Panne::class);
    }

    public function technicien()
    {
        return $this->belongsTo(User::class, 'technicien_id');
    }
}