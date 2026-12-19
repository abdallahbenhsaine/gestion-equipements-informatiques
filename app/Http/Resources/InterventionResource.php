<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InterventionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'type_libelle' => $this->type === 'preventive' ? 'Préventive' : 'Corrective',
            'diagnostic' => $this->diagnostic,
            'actions' => $this->actions,
            'pieces_remplacees' => $this->pieces_remplacees,
            'cout' => $this->cout,
            'duree' => $this->duree,
            // Durée lisible : 90 → "1 h 30 min"
            // intdiv() : division entière ; % : le reste
            'duree_libelle' => $this->duree
                ? (intdiv($this->duree, 60) ? intdiv($this->duree, 60) . ' h ' : '') . ($this->duree % 60) . ' min'
                : null,
            'date_intervention' => $this->date_intervention?->format('Y-m-d H:i'),

            'panne_id' => $this->panne_id,
            'equipement_id' => $this->equipement_id,

            'technicien' => new UserResource($this->whenLoaded('technicien')),
            'equipement' => new EquipementResource($this->whenLoaded('equipement')),
            'panne' => new PanneResource($this->whenLoaded('panne')),
        ];
    }
}