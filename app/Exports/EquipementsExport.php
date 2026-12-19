<?php

namespace App\Exports;

use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

/**
 * Export Excel dyal l'inventaire des équipements.
 *
 * Les "Concerns" = les options dyal l'export :
 *   FromQuery      → les données jayin men requête Eloquent (kat-traité b paquets, khfif 3la la mémoire)
 *   WithHeadings   → la ligne lowla (les titres dyal les colonnes)
 *   WithMapping    → kifach kol équipement kayt7awel l ligne Excel
 *   ShouldAutoSize → largeur dyal les colonnes automatique
 *   WithStyles     → style (les titres b le gras)
 */
class EquipementsExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    // Les libellés lisibles dyal les états (la base kat7afed "en_panne", Excel y-affichi "En panne")
    private const ETATS = [
        'disponible' => 'Disponible',
        'affecte' => 'Affecté',
        'en_panne' => 'En panne',
        'en_maintenance' => 'En maintenance',
        'reforme' => 'Réformé',
    ];

    /**
     * Le contrôleur kaysifet la requête déjà filtrée (état, catégorie, localisation).
     * "private Builder $query" : PHP kaykhle9 la propriété $this->query bo7do.
     */
    public function __construct(private Builder $query)
    {
    }

    /**
     * query() : la requête li Laravel Excel ghadi y-exécuti.
     * ": Builder" : le type de retour obligatoire f la version jdida dyal Laravel Excel
     * (khasso ytsab9 m3a la méthode query() dyal l'interface FromQuery).
     */
    public function query(): Builder
    {
        return $this->query;
    }

    /**
     * headings() : les titres dyal les colonnes (la ligne 1 f Excel).
     */
    public function headings(): array
    {
        return [
            'Code inventaire',
            'Marque',
            'Modèle',
            'N° série',
            'Catégorie',
            'Fournisseur',
            'Localisation',
            'État',
            'Affecté à',
            'Date achat',
            'Prix achat (DH)',
            'Fin garantie',
        ];
    }

    /**
     * map() : kat-exécuta 3la kol équipement → kayrje3 les cellules dyal la ligne.
     * L'ordre khasso ytsab9 m3a l'ordre dyal headings().
     * ?-> : ila la relation null (ex : ma-3endouch fournisseur), kayrje3 null bla erreur.
     */
    public function map($e): array
    {
        return [
            $e->code_inventaire,
            $e->marque,
            $e->modele,
            $e->numero_serie,
            $e->categorie?->nom,
            $e->fournisseur?->raison_sociale,
            $e->localisation ? "{$e->localisation->batiment} - {$e->localisation->bureau}" : null,
            self::ETATS[$e->etat] ?? $e->etat,
            // L'employé li 3endo l'équipement daba, wla le service
            $e->affectationActive?->user?->nom_complet ?? $e->affectationActive?->service?->nom,
            $e->date_achat?->format('d/m/Y'),
            $e->prix_achat,
            $e->date_fin_garantie?->format('d/m/Y'),
        ];
    }

    /**
     * styles() : la ligne 1 (les titres) b le gras.
     */
    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}