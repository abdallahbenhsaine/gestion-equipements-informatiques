<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\InterventionRequest;
use App\Http\Resources\InterventionResource;
use App\Models\Intervention;
use App\Models\Panne;
use Illuminate\Http\Request;

class InterventionController extends Controller
{
    /**
     * GET /api/interventions
     * admin → kolchi ; technicien → ghir dyalo
     * Filtres : ?type=preventive  ?equipement_id=  ?panne_id=  ?per_page=
     */
    public function index(Request $request)
    {
        $user = auth('api')->user();

        $query = Intervention::query()->with(['technicien', 'equipement']);

        if ($user->hasRole('technicien')) {
            $query->where('technicien_id', $user->id);
        }

        $query->when($request->type, fn ($q, $v) => $q->where('type', $v));
        $query->when($request->equipement_id, fn ($q, $v) => $q->where('equipement_id', $v));
        $query->when($request->panne_id, fn ($q, $v) => $q->where('panne_id', $v));

        $query->latest('date_intervention');

        $perPage = min($request->integer('per_page', 10), 100);

        return InterventionResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/interventions
     */
    public function store(InterventionRequest $request)
    {
        $user = auth('api')->user();
        $data = $request->validated();

        // Le technicien : dima howa raso. L'admin : y9der y7edded technicien wla ykoun howa
        $technicienId = $user->hasRole('technicien')
            ? $user->id
            : ($data['technicien_id'] ?? $user->id);

        // ---------- Intervention corrective (3la panne) ----------
        if ($data['type'] === 'corrective') {
            $panne = Panne::findOrFail($data['panne_id']);

            // Ghir pannes "en_cours" (assignées) kat9bel interventions
            if ($panne->statut !== 'en_cours') {
                return response()->json([
                    'message' => "On ne peut ajouter une intervention qu'à une panne en cours (assignée à un technicien).",
                ], 409);
            }

            // Le technicien ghir 3la les pannes dyalo
            if ($user->hasRole('technicien') && $panne->technicien_id !== $user->id) {
                return response()->json(['message' => 'Cette panne ne vous est pas assignée.'], 403);
            }

            // L'équipement kayji men la panne (machi men l'utilisateur → ma-ykounch ghalat)
            $data['equipement_id'] = $panne->equipement_id;
        } else {
            // Préventive : ma-kaynach panne
            $data['panne_id'] = null;
        }

        $intervention = new Intervention();
        $intervention->forceFill([
            'equipement_id' => $data['equipement_id'],
            'panne_id' => $data['panne_id'],
            'technicien_id' => $technicienId,
            'type' => $data['type'],
            'diagnostic' => $data['diagnostic'] ?? null,
            'actions' => $data['actions'],
            'pieces_remplacees' => $data['pieces_remplacees'] ?? null,
            'cout' => $data['cout'] ?? 0,
            'duree' => $data['duree'] ?? null,
            'date_intervention' => $data['date_intervention'] ?? now(),
        ])->save();

        $intervention->load(['technicien', 'equipement']);

        return (new InterventionResource($intervention))
            ->additional(['message' => 'Intervention enregistrée avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/interventions/{intervention}
     */
    public function show(Intervention $intervention)
    {
        $user = auth('api')->user();

        if ($user->hasRole('technicien') && $intervention->technicien_id !== $user->id) {
            return response()->json(['message' => 'Accès refusé.'], 403);
        }

        $intervention->load(['technicien', 'equipement', 'panne']);

        return new InterventionResource($intervention);
    }
}