<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AffectationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date_affectation' => $this->date_affectation?->format('Y-m-d'),
            'date_retour' => $this->date_retour?->format('Y-m-d'),
            // en_cours : true ila mazal ma-trej3atch → React y-affichi badge "En cours"
            'en_cours' => is_null($this->date_retour),
            'etat_retour' => $this->etat_retour,
            'observation' => $this->observation,

            'equipement' => new EquipementResource($this->whenLoaded('equipement')),
            'user' => new UserResource($this->whenLoaded('user')),
            'service' => new ServiceResource($this->whenLoaded('service')),

            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}