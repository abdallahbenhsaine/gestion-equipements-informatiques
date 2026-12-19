<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PanneRequest;
use App\Http\Resources\PanneResource;
use App\Models\Affectation;
use App\Models\Equipement;
use App\Models\Panne;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use App\Notifications\NouvellePanne;
use App\Notifications\PanneAssignee;
use App\Notifications\PanneResolue;
use Illuminate\Support\Facades\Notification;

class PanneController extends Controller
{
    /**
     * GET /api/pannes
     * Chaque rôle kaychouf ghir li kaykhosso :
     *   admin      → ga3 les pannes
     *   technicien → les pannes li assignées lih
     *   employe    → les pannes li déclara
     * Filtres : ?statut=ouverte  ?priorite=urgente  ?equipement_id=  ?technicien_id=  ?per_page=
     */
    public function index(Request $request)
    {
        $user = auth('api')->user();

        $query = Panne::query()->with(['equipement', 'declarant', 'technicien']);

        // Filtre automatique 3la 7sab le rôle (sécurité : l'employé ma-ychoufch pannes dyal les autres)
        if ($user->hasRole('technicien')) {
            $query->where('technicien_id', $user->id);
        } elseif ($user->hasRole('employe')) {
            $query->where('declarant_id', $user->id);
        }

        $query->when($request->statut, fn ($q, $v) => $q->where('statut', $v));
        $query->when($request->priorite, fn ($q, $v) => $q->where('priorite', $v));
        $query->when($request->equipement_id, fn ($q, $v) => $q->where('equipement_id', $v));
        $query->when($request->technicien_id, fn ($q, $v) => $q->where('technicien_id', $v));

        // Tri : les urgentes lowlin, mn b3d les plus jdad
        // FIELD() (MySQL) : kayrettab 3la 7sab l'ordre li 3tinah
        $query->orderByRaw("FIELD(priorite, 'urgente', 'haute', 'moyenne', 'basse')")
              ->latest('date_declaration');

        $perPage = min($request->integer('per_page', 10), 100);

        return PanneResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/pannes
     * Déclarer une panne.
     */
    public function store(PanneRequest $request)
    {
        $user = auth('api')->user();
        $data = $request->validated();

        // L'employé y9der y-déclari ghir 3la équipement li 3endo daba
        if ($user->hasRole('employe')) {
            $estASoi = Affectation::where('equipement_id', $data['equipement_id'])
                ->where('user_id', $user->id)
                ->whereNull('date_retour')
                ->exists();

            if (! $estASoi) {
                return response()->json([
                    'message' => "Vous ne pouvez déclarer une panne que sur un équipement qui vous est affecté.",
                ], 403);
            }
        }

        $resultat = DB::transaction(function () use ($data, $user) {
            $equipement = Equipement::whereKey($data['equipement_id'])->lockForUpdate()->firstOrFail();

            // Équipement réformé : ma-kayt-réparach
            if ($equipement->etat === Equipement::REFORME) {
                return 'reforme';
            }

            // Déjà kayna panne ma-tsallatch 3la had l'équipement → ma-ndirouch doublon
            $panneOuverte = $equipement->pannes()->whereIn('statut', ['ouverte', 'en_cours'])->exists();
            if ($panneOuverte) {
                return 'doublon';
            }

            // forceFill : declarant_id, statut w date_declaration ma-kayjiwch men l'utilisateur
            // (le serveur li kay7eddhom → sécurité)
            $panne = new Panne();
            $panne->forceFill([
                'equipement_id' => $equipement->id,
                'declarant_id' => $user->id,
                'titre' => $data['titre'],
                'description' => $data['description'],
                'priorite' => $data['priorite'] ?? 'moyenne',
                'statut' => 'ouverte',
                'date_declaration' => now(),
            ])->save();

            // L'équipement kaywelli "en_panne"
            $equipement->forceFill(['etat' => Equipement::EN_PANNE])->save();

            return $panne;
        });

        if ($resultat === 'reforme') {
            return response()->json(['message' => 'Cet équipement est réformé.'], 409);
        }
        if ($resultat === 'doublon') {
            return response()->json([
                'message' => 'Une panne est déjà en cours de traitement pour cet équipement.',
            ], 409);
        }

        $resultat->load(['equipement', 'declarant']);

                // Notification l ga3 les admins actifs
        // Notification::send() : katsifet nefs la notification l bzaf dyal les utilisateurs
        $admins = User::where('role', 'admin')->where('actif', true)->get();
        Notification::send($admins, new NouvellePanne($resultat));

        return (new PanneResource($resultat))
            ->additional(['message' => 'Panne déclarée avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/pannes/{panne}
     */
    public function show(Panne $panne)
    {
        if (! $this->peutVoir($panne)) {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        $panne->load(['equipement.localisation', 'declarant', 'technicien', 'interventions.technicien']);

        return new PanneResource($panne);
    }

    /**
     * PATCH /api/pannes/{panne}/assigner   (admin)
     * Body : { "technicien_id": 2 }
     */
    public function assigner(Request $request, Panne $panne)
    {
        $request->validate([
            // exists m3a where : l'utilisateur khasso ykoun technicien w actif
            'technicien_id' => [
                'required', 'integer',
                Rule::exists('users', 'id')->where('role', 'technicien')->where('actif', true),
            ],
        ], [
            'technicien_id.required' => 'Le technicien est obligatoire.',
            'technicien_id.exists' => "Cet utilisateur n'est pas un technicien actif.",
        ]);

        // Ma-n-assigniwch panne déjà résolue / clôturée
        if (in_array($panne->statut, ['resolue', 'cloturee'])) {
            return response()->json(['message' => 'Cette panne est déjà résolue ou clôturée.'], 409);
        }

        // Mlli kat-assigna, la panne katwelli "en_cours"
        $panne->forceFill([
            'technicien_id' => $request->technicien_id,
            'statut' => 'en_cours',
        ])->save();

        $panne->load(['equipement', 'declarant', 'technicien']);

                // notify() : katsifet la notification l utilisateur wa7ed (méthode dyal le trait Notifiable)
        $panne->technicien->notify(new PanneAssignee($panne));

        return (new PanneResource($panne))
            ->additional(['message' => 'Technicien assigné avec succès.']);
    }

    /**
     * PATCH /api/pannes/{panne}/statut   (admin + technicien)
     * Body : { "statut": "resolue" }  wla  { "statut": "cloturee" }
     */
    public function changerStatut(Request $request, Panne $panne)
    {
        $user = auth('api')->user();

        $request->validate([
            'statut' => ['required', Rule::in(['resolue', 'cloturee'])],
        ], [
            'statut.required' => 'Le statut est obligatoire.',
            'statut.in' => 'Statut non autorisé (resolue ou cloturee).',
        ]);

        // Le technicien y9der ybeddel ghir les pannes li assignées lih
        if ($user->hasRole('technicien') && $panne->technicien_id !== $user->id) {
            return response()->json(['message' => "Cette panne ne vous est pas assignée."], 403);
        }

        // ---------- Résoudre ----------
        if ($request->statut === 'resolue') {
            if ($panne->statut !== 'en_cours') {
                return response()->json([
                    'message' => 'Seule une panne en cours peut être marquée comme résolue.',
                ], 409);
            }

            // Ma-n-résoudiwch bla 7ta intervention (khass le technicien ykteb chno dar)
            if (! $panne->interventions()->exists()) {
                return response()->json([
                    'message' => "Ajoutez au moins une intervention avant de résoudre la panne.",
                ], 409);
            }

            DB::transaction(function () use ($panne) {
                $panne->forceFill(['statut' => 'resolue', 'date_resolution' => now()])->save();

                // L'équipement : "affecte" ila mazal 3and chi wa7ed, sinon "disponible"
                $equipement = Equipement::withTrashed()->find($panne->equipement_id);
                if ($equipement && $equipement->etat === Equipement::EN_PANNE) {
                    $nouvelEtat = $equipement->affectationActive()->exists()
                        ? Equipement::AFFECTE
                        : Equipement::DISPONIBLE;
                    $equipement->forceFill(['etat' => $nouvelEtat])->save();
                }
            });

            $message = 'Panne marquée comme résolue.';
        }

        // ---------- Clôturer (admin seulement) ----------
        else {
            if (! $user->hasRole('admin')) {
                return response()->json(['message' => "Seul l'administrateur peut clôturer une panne."], 403);
            }
            if ($panne->statut !== 'resolue') {
                return response()->json(['message' => 'Seule une panne résolue peut être clôturée.'], 409);
            }

            $panne->forceFill(['statut' => 'cloturee'])->save();
            $message = 'Panne clôturée.';
        }

        $panne->refresh()->load(['equipement', 'declarant', 'technicien']);

                // Panne résolue → nkhbro l'employé li déclaraha
        if ($panne->statut === 'resolue' && $panne->declarant) {
            $panne->declarant->notify(new PanneResolue($panne));
        }

        return (new PanneResource($panne))->additional(['message' => $message]);
    }

    /**
     * Méthode privée : wach l'utilisateur connecté msmo7 lo ychouf had la panne ?
     */
    private function peutVoir(Panne $panne): bool
    {
        $user = auth('api')->user();

        return match ($user->role) {
            'admin' => true,
            'technicien' => $panne->technicien_id === $user->id,
            'employe' => $panne->declarant_id === $user->id,
            default => false,
        };
    }
}