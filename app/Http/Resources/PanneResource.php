<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PanneResource extends JsonResource
{
    // Libellés lisibles l l'affichage f React
    private const STATUTS = [
        'ouverte' => 'Ouverte',
        'en_cours' => 'En cours',
        'resolue' => 'Résolue',
        'cloturee' => 'Clôturée',
    ];

    private const PRIORITES = [
        'basse' => 'Basse',
        'moyenne' => 'Moyenne',
        'haute' => 'Haute',
        'urgente' => 'Urgente',
    ];

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'description' => $this->description,
            'priorite' => $this->priorite,
            'priorite_libelle' => self::PRIORITES[$this->priorite] ?? $this->priorite,
            'statut' => $this->statut,
            'statut_libelle' => self::STATUTS[$this->statut] ?? $this->statut,

            // format('Y-m-d H:i') : date + heure → "2026-12-18 16:30"
            'date_declaration' => $this->date_declaration?->format('Y-m-d H:i'),
            'date_resolution' => $this->date_resolution?->format('Y-m-d H:i'),

            // Délai de résolution b les heures (statistiques dyal le dashboard)
            // diffInHours() : la différence bin 2 dates b les heures
            'delai_heures' => $this->date_resolution
                ? round($this->date_declaration->diffInHours($this->date_resolution), 1)
                : null,

            'equipement_id' => $this->equipement_id,
            'technicien_id' => $this->technicien_id,

            'equipement' => new EquipementResource($this->whenLoaded('equipement')),
            'declarant' => new UserResource($this->whenLoaded('declarant')),
            'technicien' => new UserResource($this->whenLoaded('technicien')),
            'interventions' => InterventionResource::collection($this->whenLoaded('interventions')),

            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}