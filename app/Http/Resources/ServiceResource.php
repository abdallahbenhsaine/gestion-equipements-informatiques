<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    // toArray : n7eddo exactement les champs li kaymchiw l React
    // Avantage : ila tbeddlat la base, le format dyal l'API kayb9a stable
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'description' => $this->description,
            // whenCounted : kayban ghir ila le contrôleur dar withCount('users')
            // sinon kayt7eyed men le JSON (bla requête zayda)
            'nb_employes' => $this->whenCounted('users'),
            // format('d/m/Y') : date b le format marocain/français → 17/12/2026
            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}