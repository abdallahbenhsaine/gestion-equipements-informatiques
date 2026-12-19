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
 * Export Excel dyal le rapport des interventions (sur une période).
 */
class InterventionsExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    /**
     * La requête déjà filtrée b la période (date_debut → date_fin) men le contrôleur.
     */
    public function __construct(private Builder $query)
    {
    }

    /**
     * ": Builder" : type de retour obligatoire (interface FromQuery).
     */
    public function query(): Builder
    {
        return $this->query;
    }

    public function headings(): array
    {
        return [
            'Date',
            'Équipement',
            'Type',
            'Technicien',
            'Panne',
            'Diagnostic',
            'Actions',
            'Pièces remplacées',
            'Durée (min)',
            'Coût (DH)',
        ];
    }

    /**
     * Kol intervention → ligne Excel (nefs l'ordre dyal headings()).
     */
    public function map($i): array
    {
        return [
            $i->date_intervention?->format('d/m/Y H:i'),
            $i->equipement?->code_inventaire,
            $i->type === 'preventive' ? 'Préventive' : 'Corrective',
            $i->technicien?->nom_complet,
            $i->panne?->titre,          // null f la maintenance préventive
            $i->diagnostic,
            $i->actions,
            $i->pieces_remplacees,
            $i->duree,
            $i->cout,
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}