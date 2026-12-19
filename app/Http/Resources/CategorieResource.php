<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategorieResource extends JsonResource
{
    /**
     * toArray() : n7eddo les champs li kaymchiw l React f le JSON.
     * $this = la catégorie (objet Categorie).
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'description' => $this->description,
            // whenCounted('equipements') : kayban ghir ila le contrôleur dar withCount('equipements')
            // Kaynfa3 f React bach n-affichiw 3adad les équipements f kol catégorie
            'nb_equipements' => $this->whenCounted('equipements'),
            // ?-> : ila created_at null, ma-ytle3ch erreur (kayrje3 null)
            // format('d/m/Y') → 17/12/2026
            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}