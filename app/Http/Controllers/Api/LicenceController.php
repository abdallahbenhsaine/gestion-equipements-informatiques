<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LicenceRequest;
use App\Http\Resources\LicenceResource;
use App\Models\Equipement;
use App\Models\Licence;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LicenceController extends Controller
{
    /**
     * GET /api/licences
     * Filtres : ?search=office  ?statut=expiree|bientot|valide  ?per_page=
     */
    public function index(Request $request)
    {
        // withCount('equipements') : 3adad les postes utilisés (requête wa7da)
        $query = Licence::query()->with('fournisseur')->withCount('equipements');

        $query->when($request->search, fn ($q, $s) => $q->where('logiciel', 'like', "%{$s}%"));

        // Filtre 3la 7sab l'expiration
        if ($request->statut === 'expiree') {
            $query->whereNotNull('date_expiration')->where('date_expiration', '<', now()->toDateString());
        } elseif ($request->statut === 'bientot') {
            $query->whereBetween('date_expiration', [now()->toDateString(), now()->addDays(30)->toDateString()]);
        } elseif ($request->statut === 'valide') {
            // Valide = perpétuelle WLA mazal ma-tsalat
            $query->where(function ($q) {
                $q->whereNull('date_expiration')
                  ->orWhere('date_expiration', '>=', now()->toDateString());
            });
        }

        $query->orderBy('logiciel');

        $perPage = min($request->integer('per_page', 10), 100);

        return LicenceResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/licences
     */
    public function store(LicenceRequest $request)
    {
        $licence = Licence::create($request->validated());

        $licence->load('fournisseur')->loadCount('equipements');

        return (new LicenceResource($licence))
            ->additional(['message' => 'Licence créée avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/licences/{licence}
     */
    public function show(Licence $licence)
    {
        $licence->load(['fournisseur', 'equipements'])->loadCount('equipements');

        return new LicenceResource($licence);
    }

    /**
     * PUT /api/licences/{licence}
     */
    public function update(LicenceRequest $request, Licence $licence)
    {
        $data = $request->validated();

        // Ma-n9edrouch n9esso nb_postes t7t 3adad les équipements li déjà fihom la licence
        $utilises = $licence->equipements()->count();
        if ($data['nb_postes'] < $utilises) {
            return response()->json([
                'message' => "Impossible : la licence est déjà installée sur {$utilises} poste(s).",
                'errors' => ['nb_postes' => ["Minimum : {$utilises} poste(s) déjà utilisés."]],
            ], 422);
        }

        $licence->update($data);

        $licence->load('fournisseur')->loadCount('equipements');

        return (new LicenceResource($licence))
            ->additional(['message' => 'Licence modifiée avec succès.']);
    }

    /**
     * DELETE /api/licences/{licence}
     * La table pivot fiha cascadeOnDelete → les installations kaytms7o m3aha automatiquement.
     */
    public function destroy(Licence $licence)
    {
        $licence->delete();

        return response()->json(['message' => 'Licence supprimée avec succès.']);
    }

    /**
     * POST /api/licences/{licence}/equipements
     * Installer la licence 3la équipement.
     * Body : { "equipement_id": 1, "date_installation": "2026-12-18" }
     */
    public function installer(Request $request, Licence $licence)
    {
        $request->validate([
            'equipement_id' => [
                'required', 'integer',
                Rule::exists('equipements', 'id')->whereNull('deleted_at'),
            ],
            'date_installation' => ['nullable', 'date', 'before_or_equal:today'],
        ], [
            'equipement_id.required' => "L'équipement est obligatoire.",
            'equipement_id.exists' => "L'équipement choisi n'existe pas.",
            'date_installation.before_or_equal' => "La date d'installation ne peut pas être dans le futur.",
        ]);

        // 1) Licence expirée
        if ($licence->date_expiration && $licence->date_expiration->isPast()) {
            return response()->json(['message' => 'Cette licence est expirée.'], 409);
        }

        // 2) Déjà installée 3la had l'équipement
        // where('equipements.id', ...) : n7eddo la table 7it la requête fiha join m3a le pivot
        if ($licence->equipements()->where('equipements.id', $request->equipement_id)->exists()) {
            return response()->json(['message' => 'Cette licence est déjà installée sur cet équipement.'], 409);
        }

        // 3) Ma-b9ach postes disponibles
        if ($licence->equipements()->count() >= $licence->nb_postes) {
            return response()->json([
                'message' => "Plus de postes disponibles pour cette licence ({$licence->nb_postes} utilisés).",
            ], 409);
        }

        // 4) Réformé : ma-n-installiwch fih
        $equipement = Equipement::findOrFail($request->equipement_id);
        if ($equipement->etat === Equipement::REFORME) {
            return response()->json(['message' => 'Impossible : cet équipement est réformé.'], 409);
        }

        // attach() : kayzid ligne f la table pivot equipement_licence
        // 2ème paramètre : les colonnes supplémentaires dyal le pivot
        $licence->equipements()->attach($equipement->id, [
            'date_installation' => $request->date_installation ?? now()->toDateString(),
        ]);

        $licence->load(['fournisseur', 'equipements'])->loadCount('equipements');

        return (new LicenceResource($licence))
            ->additional(['message' => 'Licence installée sur l\'équipement.']);
    }

    /**
     * DELETE /api/licences/{licence}/equipements/{equipement}
     * Désinstaller : le poste kayrje3 disponible.
     */
    public function desinstaller(Licence $licence, Equipement $equipement)
    {
        // detach() : kayms7 la ligne men le pivot ; kayrje3 3adad les lignes li tms7o
        $supprime = $licence->equipements()->detach($equipement->id);

        if (! $supprime) {
            return response()->json(['message' => "Cette licence n'est pas installée sur cet équipement."], 404);
        }

        $licence->load(['fournisseur', 'equipements'])->loadCount('equipements');

        return (new LicenceResource($licence))
            ->additional(['message' => 'Licence désinstallée de l\'équipement.']);
    }
}