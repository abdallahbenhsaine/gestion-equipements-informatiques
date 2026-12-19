<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AffectationRequest;
use App\Http\Requests\RestitutionRequest;
use App\Http\Resources\AffectationResource;
use App\Models\Affectation;
use App\Models\Equipement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AffectationController extends Controller
{
    /**
     * GET /api/affectations
     * Filtres : ?en_cours=1  ?user_id=  ?service_id=  ?equipement_id=  ?per_page=
     */
    public function index(Request $request)
    {
        $query = Affectation::query()->with(['equipement.categorie', 'user', 'service']);

        // en_cours=1 → ghir li mazal ma trej3ouch ; en_cours=0 → ghir li trej3o
        if ($request->has('en_cours')) {
            $request->boolean('en_cours')
                ? $query->whereNull('date_retour')
                : $query->whereNotNull('date_retour');
        }

        $query->when($request->user_id, fn ($q, $id) => $q->where('user_id', $id));
        $query->when($request->service_id, fn ($q, $id) => $q->where('service_id', $id));
        $query->when($request->equipement_id, fn ($q, $id) => $q->where('equipement_id', $id));

        $query->latest('date_affectation')->latest('id');

        $perPage = min($request->integer('per_page', 10), 100);

        return AffectationResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/affectations
     * Affecter un équipement disponible l employé / service.
     */
    public function store(AffectationRequest $request)
    {
        $data = $request->validated();

        // DB::transaction : 2 opérations (créer l'affectation + beddel l'état dyal l'équipement)
        // ya ytnefdo bjoj, ya walou (ila wa93 erreur f wa7da, kolchi kayrje3 kif kan → "rollback")
        // Hakka ma-ykounch 3andna affectation w l'équipement mazal "disponible"
        $resultat = DB::transaction(function () use ($data) {

            // lockForUpdate() : kay-bloqui la ligne dyal l'équipement 7ta tsali la transaction
            // Ila 2 admins 3ayto f nefs l'wa9t bach y-affectiw nefs l'équipement,
            // le deuxième kaytsenna, w mn b3d ghadi yl9ah "affecte" → refus
            $equipement = Equipement::whereKey($data['equipement_id'])->lockForUpdate()->firstOrFail();

            if ($equipement->etat !== Equipement::DISPONIBLE) {
                return null; // kanrje3o null → message d'erreur barra la transaction
            }

            $affectation = Affectation::create([
                'equipement_id' => $equipement->id,
                'user_id' => $data['user_id'] ?? null,
                'service_id' => $data['service_id'] ?? null,
                // ?? now() : ila ma-tsiftatch la date → lyoum
                'date_affectation' => $data['date_affectation'] ?? now()->toDateString(),
                'observation' => $data['observation'] ?? null,
            ]);

            // L'équipement kaywelli "affecte"
            $equipement->forceFill(['etat' => Equipement::AFFECTE])->save();

            return $affectation;
        });

        if (! $resultat) {
            return response()->json([
                'message' => "Cet équipement n'est pas disponible (déjà affecté, en panne, en maintenance ou réformé).",
            ], 409);
        }

        $resultat->load(['equipement', 'user', 'service']);

        return (new AffectationResource($resultat))
            ->additional(['message' => 'Équipement affecté avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/affectations/{affectation}
     */
    public function show(Affectation $affectation)
    {
        $affectation->load(['equipement.categorie', 'user', 'service']);

        return new AffectationResource($affectation);
    }

    /**
     * POST /api/affectations/{affectation}/restituer
     * L'employé kayrje3 l'équipement.
     */
    public function restituer(RestitutionRequest $request, Affectation $affectation)
    {
        // Déjà restituée : ma-n3awdouch
        if (! is_null($affectation->date_retour)) {
            return response()->json(['message' => 'Cet équipement a déjà été restitué.'], 409);
        }

        $data = $request->validated();

        DB::transaction(function () use ($affectation, $data) {
            // 1) Kan-clôturiw l'affectation
            $affectation->update([
                'date_retour' => $data['date_retour'] ?? now()->toDateString(),
                'etat_retour' => $data['etat_retour'] ?? null,
                // Ila kanet observation jdida, kanzidoha m3a l9dima (bla ma nms7o l9dima)
                'observation' => trim(($affectation->observation ?? '') . "\n" . ($data['observation'] ?? '')) ?: null,
            ]);

            // 2) L'équipement : "en_panne" ila rje3 khasser, sinon "disponible"
                        // L'équipement li kan déjà "en_panne" (panne déclarée) kayb9a en_panne ;
            // sinon "en_panne" ila l'admin cocha en_panne, wla "disponible"
            $equipement = Equipement::withTrashed()->find($affectation->equipement_id);
            $dejaEnPanne = $equipement?->etat === Equipement::EN_PANNE;
            $nouvelEtat = ($dejaEnPanne || ($data['en_panne'] ?? false))
                ? Equipement::EN_PANNE
                : Equipement::DISPONIBLE;

            // withTrashed() + first() : 7ta ila l'équipement soft-deleted (cas rare)
                        $equipement?->forceFill(['etat' => $nouvelEtat])->save();
        });

        $affectation->refresh()->load(['equipement', 'user', 'service']);

        return (new AffectationResource($affectation))
            ->additional(['message' => 'Restitution enregistrée avec succès.']);
    }

    /**
     * GET /api/mes-equipements
     * L'employé connecté kaychouf les équipements li 3endo daba.
     */
    public function mesEquipements()
    {
        $affectations = Affectation::query()
            ->with(['equipement.categorie', 'equipement.localisation'])
            ->where('user_id', auth('api')->id())   // ghir dyalo
            ->whereNull('date_retour')              // ghir li mazal 3endo
            ->latest('date_affectation')
            ->get();

        return AffectationResource::collection($affectations);
    }
}