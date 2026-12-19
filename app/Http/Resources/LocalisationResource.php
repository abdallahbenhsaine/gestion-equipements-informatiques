<?php

// namespace : khasso ytsab9 m3a le dossier app/Http/Resources
// (sinon le contrôleur ma-ghadich yl9a la classe)
namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Smiyt la classe khassha tkoun nefs smiyt le fichier : LocalisationResource.php
class LocalisationResource extends JsonResource
{
    /**
     * toArray() : les champs li kaymchiw l React f le JSON.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'batiment' => $this->batiment,
            'etage' => $this->etage,
            'bureau' => $this->bureau,
            // libelle : texte jahez l l'affichage → "Bâtiment A - 1er étage - Bureau 101"
            // array_filter() : kay7eyed l'étage ila kan null (bach ma ykounch "- -")
            'libelle' => implode(' - ', array_filter([$this->batiment, $this->etage, $this->bureau])),
            // 3adad les équipements (ghir ila le contrôleur dar withCount)
            'nb_equipements' => $this->whenCounted('equipements'),
            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}