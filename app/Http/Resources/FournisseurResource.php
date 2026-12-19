<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FournisseurResource extends JsonResource
{
    /**
     * toArray() : n7eddo les champs li kaymchiw l React f le JSON.
     * $this = le fournisseur (objet Fournisseur).
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'raison_sociale' => $this->raison_sociale,
            'contact' => $this->contact,
            'telephone' => $this->telephone,
            'email' => $this->email,
            'adresse' => $this->adresse,
            // whenCounted : kayban ghir ila le contrôleur dar withCount(...)
            // 3adad les équipements w les licences li jaw men had le fournisseur
            'nb_equipements' => $this->whenCounted('equipements'),
            'nb_licences' => $this->whenCounted('licences'),
            // ?-> : ila created_at null, ma-ytle3ch erreur
            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}