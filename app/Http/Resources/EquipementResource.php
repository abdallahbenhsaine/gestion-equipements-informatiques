<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EquipementResource extends JsonResource
{
    /**
     * Libellés lisibles dyal les états (l'affichage f React)
     * La base kat7afed 3la "en_panne", React y-affichi "En panne"
     */
    private const ETATS = [
        'disponible' => 'Disponible',
        'affecte' => 'Affecté',
        'en_panne' => 'En panne',
        'en_maintenance' => 'En maintenance',
        'reforme' => 'Réformé',
    ];

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code_inventaire' => $this->code_inventaire,
            'numero_serie' => $this->numero_serie,
            'marque' => $this->marque,
            'modele' => $this->modele,
            'designation' => "{$this->marque} {$this->modele}", // ex : "Dell Latitude 5440"
            'caracteristiques' => $this->caracteristiques,

            // ?-> : ila la date null → null (bla erreur)
            // format('Y-m-d') : le format li kay9bel <input type="date"> f React
            'date_achat' => $this->date_achat?->format('Y-m-d'),
            'prix_achat' => $this->prix_achat,
            'date_fin_garantie' => $this->date_fin_garantie?->format('Y-m-d'),

            // Infos 3la la garantie : React y-affichi badge (vert / orange / rouge)
            'garantie_expiree' => $this->date_fin_garantie ? $this->date_fin_garantie->isPast() : null,
            'garantie_expire_bientot' => $this->garantieExpireBientot(),

            'etat' => $this->etat,
            'etat_libelle' => self::ETATS[$this->etat] ?? $this->etat,

            // asset() : kaybni le lien complet → http://127.0.0.1:8000/storage/equipements/xxx.jpg
            'photo_url' => $this->photo ? asset('storage/' . $this->photo) : null,

            // Les ids (l les <select> f le formulaire de modification)
            'categorie_id' => $this->categorie_id,
            'fournisseur_id' => $this->fournisseur_id,
            'localisation_id' => $this->localisation_id,

            // whenLoaded : la relation kat-zad ghir ila le contrôleur dar with() / load()
            // → bla requêtes SQL zaydin ila ma-7tajnahach
            'categorie' => new CategorieResource($this->whenLoaded('categorie')),
            'fournisseur' => new FournisseurResource($this->whenLoaded('fournisseur')),
            'localisation' => new LocalisationResource($this->whenLoaded('localisation')),

            // L'affectation en cours : chkoun 3endo l'équipement daba
            'affectation_active' => $this->whenLoaded('affectationActive', function () {
                return $this->affectationActive ? [
                    'id' => $this->affectationActive->id,
                    'date_affectation' => $this->affectationActive->date_affectation?->format('Y-m-d'),
                    'user' => $this->affectationActive->user?->only(['id', 'nom', 'prenom', 'email']),
                    'service' => $this->affectationActive->service?->only(['id', 'nom']),
                ] : null;
            }),

            // Historique (ghir f la fiche détaillée "show")
            'affectations' => $this->whenLoaded('affectations'),
            'pannes' => $this->whenLoaded('pannes'),
            'interventions' => $this->whenLoaded('interventions'),

            'created_at' => $this->created_at?->format('d/m/Y'),
        ];
    }
}