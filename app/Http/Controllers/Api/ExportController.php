<?php

namespace App\Http\Controllers\Api;

use App\Exports\EquipementsExport;
use App\Exports\InterventionsExport;
use App\Http\Controllers\Controller;
use App\Models\Affectation;
use App\Models\Equipement;
use App\Models\Intervention;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Maatwebsite\Excel\Facades\Excel;

class ExportController extends Controller
{
    private const ETATS = [
        'disponible' => 'Disponible', 'affecte' => 'Affecté', 'en_panne' => 'En panne',
        'en_maintenance' => 'En maintenance', 'reforme' => 'Réformé',
    ];

    /**
     * GET /api/exports/equipements/pdf    ?etat=  ?categorie_id=  ?localisation_id=
     */
    public function equipementsPdf(Request $request)
    {
        $equipements = $this->requeteEquipements($request)->get();

        // loadView : kay7awel la vue Blade l PDF
        // setPaper('a4', 'landscape') : A4 b l'3red (7it le tableau fih bzaf dyal les colonnes)
        $pdf = Pdf::loadView('pdf.inventaire', [
            'equipements' => $equipements,
            'etats' => self::ETATS,
        ])->setPaper('a4', 'landscape');

        // download() : le navigateur kaytelecharji le fichier
        return $pdf->download('inventaire-' . now()->format('Y-m-d') . '.pdf');
    }

    /**
     * GET /api/exports/equipements/excel   (nefs les filtres)
     */
    public function equipementsExcel(Request $request)
    {
        return Excel::download(
            new EquipementsExport($this->requeteEquipements($request)),
            'inventaire-' . now()->format('Y-m-d') . '.xlsx'
        );
    }

    /**
     * GET /api/exports/affectations/{affectation}/fiche
     * La fiche de remise à signer (PDF).
     */
    public function ficheRemise(Affectation $affectation)
    {
        $affectation->load(['equipement.categorie', 'user.service', 'service']);

        $pdf = Pdf::loadView('pdf.fiche-remise', ['affectation' => $affectation]);

        return $pdf->download("fiche-remise-{$affectation->id}.pdf");
    }

    /**
     * GET /api/exports/interventions/pdf   ?date_debut=2026-01-01&date_fin=2026-12-31
     */
    public function interventionsPdf(Request $request)
    {
        [$debut, $fin] = $this->periode($request);

        $interventions = $this->requeteInterventions($debut, $fin)->get();

        $pdf = Pdf::loadView('pdf.interventions', compact('interventions', 'debut', 'fin'))
            ->setPaper('a4', 'landscape');

        return $pdf->download('interventions-' . $debut->format('Y-m-d') . '-' . $fin->format('Y-m-d') . '.pdf');
    }

    /**
     * GET /api/exports/interventions/excel   (nefs la période)
     */
    public function interventionsExcel(Request $request)
    {
        [$debut, $fin] = $this->periode($request);

        return Excel::download(
            new InterventionsExport($this->requeteInterventions($debut, $fin)),
            'interventions-' . $debut->format('Y-m-d') . '-' . $fin->format('Y-m-d') . '.xlsx'
        );
    }

    // ===================== Méthodes privées (réutilisées) =====================

    /**
     * La requête dyal les équipements m3a les filtres (PDF w Excel kaykhdmo biha)
     */
    private function requeteEquipements(Request $request)
    {
        return Equipement::query()
            ->with(['categorie', 'fournisseur', 'localisation', 'affectationActive.user', 'affectationActive.service'])
            ->when($request->etat, fn ($q, $v) => $q->where('etat', $v))
            ->when($request->categorie_id, fn ($q, $v) => $q->where('categorie_id', $v))
            ->when($request->localisation_id, fn ($q, $v) => $q->where('localisation_id', $v))
            ->orderBy('code_inventaire');
    }

    /**
     * La requête dyal les interventions f la période
     */
    private function requeteInterventions(Carbon $debut, Carbon $fin)
    {
        return Intervention::query()
            ->with(['equipement', 'technicien', 'panne'])
            ->whereBetween('date_intervention', [$debut, $fin])
            ->orderBy('date_intervention');
    }

    /**
     * Valider w 7seb la période. Par défaut : le mois courant.
     */
    private function periode(Request $request): array
    {
        $request->validate([
            'date_debut' => ['nullable', 'date'],
            'date_fin' => ['nullable', 'date', 'after_or_equal:date_debut'],
        ], [
            'date_fin.after_or_equal' => 'La date de fin doit être après la date de début.',
        ]);

        // startOfDay / endOfDay : men 00:00:00 7ta 23:59:59 (bach ma nkhesrouch l'akhir nhar)
        $debut = $request->date_debut ? Carbon::parse($request->date_debut)->startOfDay() : now()->startOfMonth();
        $fin = $request->date_fin ? Carbon::parse($request->date_fin)->endOfDay() : now()->endOfDay();

        return [$debut, $fin];
    }
}