<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LicenceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // equipements_count : kayji men withCount('equipements') f le contrôleur
        // ?? 0 : ila ma-kanch (sécurité)
        $postesUtilises = $this->equipements_count ?? 0;

        return [
            'id' => $this->id,
            'logiciel' => $this->logiciel,

            // La clé kayna f $hidden dyal le modèle (ma-katl3ch f toArray() automatique),
            // walakin hna kan9raw $this->cle direct → katban.
            // Hadchi msmo7 7it les routes dyal les licences ghir l l'admin.
            'cle' => $this->cle,

            'nb_postes' => $this->nb_postes,
            'postes_utilises' => $postesUtilises,
            // max(0, ...) : ma-ykounch négatif
            'postes_disponibles' => max(0, $this->nb_postes - $postesUtilises),

            'date_expiration' => $this->date_expiration?->format('Y-m-d'),
            // perpetuelle : true ila ma-kaynach date d'expiration
            'perpetuelle' => is_null($this->date_expiration),
            // isPast() : la date fatet
            'expiree' => $this->date_expiration ? $this->date_expiration->isPast() : false,
            // Kat-sali f les 30 jours jayin (alerte f le dashboard)
            'expire_bientot' => $this->date_expiration
                && $this->date_expiration->isFuture()
                && $this->date_expiration->lte(now()->addDays(30)),

            'fournisseur_id' => $this->fournisseur_id,
            'fournisseur' => new FournisseurResource($this->whenLoaded('fournisseur')),

            // Les équipements li installée fihom (ghir f "show")
            'equipements' => $this->whenLoaded('equipements', function () {
                return $this->equipements->map(fn ($e) => [
                    'id' => $e->id,
                    'code_inventaire' => $e->code_inventaire,
                    'designation' => "{$e->marque} {$e->modele}",
                    // pivot : les colonnes dyal la table equipement_licence
                    'date_installation' => $e->pivot->date_installation,
                ]);
            }),

            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}