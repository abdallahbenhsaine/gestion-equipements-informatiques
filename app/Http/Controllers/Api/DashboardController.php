<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Affectation;
use App\Models\Categorie;
use App\Models\Equipement;
use App\Models\Intervention;
use App\Models\Licence;
use App\Models\Panne;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * GET /api/dashboard
     * Kayrje3 ga3 les statistiques f réponse wa7da (React kay-affichihom f cartes + graphiques).
     */
    public function __invoke(Request $request)
    {
        $user = auth('api')->user();

        // ===================== 1. ÉQUIPEMENTS =====================

        // Répartition par état : SELECT etat, COUNT(*) ... GROUP BY etat
        // pluck('total', 'etat') → ['disponible' => 5, 'affecte' => 3, ...]
        $parEtat = Equipement::select('etat', DB::raw('COUNT(*) as total'))
            ->groupBy('etat')
            ->pluck('total', 'etat');

        // Nbdaw b ga3 les états b 0, mn b3d n3emmro b les vraies valeurs
        // (hakka React dima kayl9a les 5 clés, 7ta ila chi état ma-fih walou)
        $etats = collect([
            'disponible' => 0, 'affecte' => 0, 'en_panne' => 0, 'en_maintenance' => 0, 'reforme' => 0,
        ])->merge($parEtat)->map(fn ($v) => (int) $v);

        // Répartition par catégorie (l graphique "secteurs")
        // withCount kay-ignori automatiquement les équipements soft-deleted
        $parCategorie = Categorie::withCount('equipements')
            ->orderByDesc('equipements_count')
            ->get()
            ->map(fn ($c) => ['categorie' => $c->nom, 'total' => $c->equipements_count]);

        // Valeur totale dyal le parc (bla les équipements réformés)
        $valeurParc = (float) Equipement::where('etat', '!=', Equipement::REFORME)->sum('prix_achat');

        // ===================== 2. PANNES =====================

        $pannes = [
            'ouvertes' => Panne::where('statut', 'ouverte')->count(),
            'en_cours' => Panne::where('statut', 'en_cours')->count(),
            'resolues' => Panne::whereIn('statut', ['resolue', 'cloturee'])->count(),
            'urgentes' => Panne::where('priorite', 'urgente')->whereIn('statut', ['ouverte', 'en_cours'])->count(),
        ];

        // Délai moyen de résolution b les heures
        // TIMESTAMPDIFF(MINUTE, a, b) (MySQL) : la différence b les minutes → AVG → / 60
        $delaiMoyenMinutes = Panne::whereNotNull('date_resolution')
            ->selectRaw('AVG(TIMESTAMPDIFF(MINUTE, date_declaration, date_resolution)) as moyenne')
            ->value('moyenne');
        $pannes['delai_moyen_heures'] = $delaiMoyenMinutes ? round($delaiMoyenMinutes / 60, 1) : null;

        // ===================== 3. COÛT MAINTENANCE (12 mois) =====================

        // DATE_FORMAT(date, '%Y-%m') → "2026-12" ; SUM(cout) par mois
        $coutsParMois = Intervention::selectRaw("DATE_FORMAT(date_intervention, '%Y-%m') as mois, SUM(cout) as total")
            ->where('date_intervention', '>=', now()->subMonths(11)->startOfMonth())
            ->groupBy('mois')
            ->pluck('total', 'mois');

        // Nbniw les 12 mois kamlin (b 0 l les mois li ma-fihomch interventions)
        // bach le graphique ykoun fih 12 bâtons dima
        $coutMaintenance = collect(range(11, 0))->map(function ($i) use ($coutsParMois) {
            $date = now()->subMonths($i);
            return [
                'mois' => $date->format('m/Y'),                              // l'affichage : "12/2026"
                'total' => (float) ($coutsParMois[$date->format('Y-m')] ?? 0),
            ];
        });

        // ===================== 4. ALERTES =====================

        $dans30Jours = now()->addDays(30)->toDateString();

        // Garanties li ghadi ysaliw f 30 jours
        $garanties = Equipement::whereBetween('date_fin_garantie', [now()->toDateString(), $dans30Jours])
            ->orderBy('date_fin_garantie')
            ->limit(5)
            ->get(['id', 'code_inventaire', 'marque', 'modele', 'date_fin_garantie'])
            ->map(fn ($e) => [
                'id' => $e->id,
                'code_inventaire' => $e->code_inventaire,
                'designation' => "{$e->marque} {$e->modele}",
                'date_fin_garantie' => $e->date_fin_garantie->format('Y-m-d'),
                // diffInDays : 3adad les jours li ba9in
                'jours_restants' => (int) now()->startOfDay()->diffInDays($e->date_fin_garantie),
            ]);

        // Licences li ghadi ysaliw f 30 jours
        $licences = Licence::whereBetween('date_expiration', [now()->toDateString(), $dans30Jours])
            ->orderBy('date_expiration')
            ->limit(5)
            ->get(['id', 'logiciel', 'date_expiration'])
            ->map(fn ($l) => [
                'id' => $l->id,
                'logiciel' => $l->logiciel,
                'date_expiration' => $l->date_expiration->format('Y-m-d'),
                'jours_restants' => (int) now()->startOfDay()->diffInDays($l->date_expiration),
            ]);

        // ===================== 5. DERNIÈRES PANNES =====================

        $dernieresPannes = Panne::with('equipement:id,code_inventaire,marque,modele')
            ->latest('date_declaration')
            ->limit(5)
            ->get(['id', 'titre', 'priorite', 'statut', 'date_declaration', 'equipement_id'])
            ->map(fn ($p) => [
                'id' => $p->id,
                'titre' => $p->titre,
                'priorite' => $p->priorite,
                'statut' => $p->statut,
                'date_declaration' => $p->date_declaration->format('Y-m-d H:i'),
                'equipement' => $p->equipement?->code_inventaire,
            ]);

        // ===================== RÉPONSE =====================

        $reponse = [
            'equipements' => [
                'total' => $etats->sum(),
                'par_etat' => $etats,
                'par_categorie' => $parCategorie,
                'valeur_parc' => $valeurParc,
                'affectations_en_cours' => Affectation::whereNull('date_retour')->count(),
            ],
            'pannes' => $pannes,
            'cout_maintenance' => [
                'total_annee' => $coutMaintenance->sum('total'),
                'par_mois' => $coutMaintenance,
            ],
            'alertes' => [
                'garanties' => $garanties,
                'licences' => $licences,
            ],
            'dernieres_pannes' => $dernieresPannes,
        ];

        // Le technicien : nzido les chiffres dyalo bo7do
        if ($user->hasRole('technicien')) {
            $reponse['mes_pannes'] = [
                'en_cours' => Panne::where('technicien_id', $user->id)->where('statut', 'en_cours')->count(),
                'resolues' => Panne::where('technicien_id', $user->id)->whereIn('statut', ['resolue', 'cloturee'])->count(),
            ];
        }

        return response()->json($reponse);
    }
}