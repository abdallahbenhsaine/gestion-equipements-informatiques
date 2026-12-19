<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\EquipementRequest;
use App\Http\Resources\EquipementResource;
use App\Models\Equipement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class EquipementController extends Controller
{
    /**
     * GET /api/equipements
     * Filtres optionnels :
     *   ?search=dell            → code, n° série, marque, modèle
     *   ?etat=disponible        → filtre b l'état
     *   ?categorie_id=1
     *   ?localisation_id=2
     *   ?fournisseur_id=3
     *   ?garantie=bientot       → garantie kat-sali f 30 jours
     *   ?per_page=20  ?all=1
     */
    public function index(Request $request)
    {
        // with() : "eager loading" → kaycharji les relations b 3 requêtes bark
        // blast 1 requête l kol équipement (problème "N+1")
        $query = Equipement::query()->with(['categorie', 'fournisseur', 'localisation', 'affectationActive.user']);

        $query->when($request->search, function ($q, $search) {
            $q->where(function ($sub) use ($search) {
                $sub->where('code_inventaire', 'like', "%{$search}%")
                    ->orWhere('numero_serie', 'like', "%{$search}%")
                    ->orWhere('marque', 'like', "%{$search}%")
                    ->orWhere('modele', 'like', "%{$search}%");
            });
        });

        // Filtres simples : kol wa7ed kat-zad ghir ila le paramètre kayn
        $query->when($request->etat, fn ($q, $etat) => $q->where('etat', $etat));
        $query->when($request->categorie_id, fn ($q, $id) => $q->where('categorie_id', $id));
        $query->when($request->localisation_id, fn ($q, $id) => $q->where('localisation_id', $id));
        $query->when($request->fournisseur_id, fn ($q, $id) => $q->where('fournisseur_id', $id));

        // Garantie kat-sali f les 30 jours jayin
        if ($request->garantie === 'bientot') {
            $query->whereBetween('date_fin_garantie', [now(), now()->addDays(30)]);
        }

        // latest() = orderBy('created_at', 'desc') → les plus jdad f lowel
        $query->latest();

        if ($request->boolean('all')) {
            return EquipementResource::collection($query->get());
        }

        $perPage = min($request->integer('per_page', 10), 100);

        return EquipementResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/equipements
     * ⚠️ F Postman/React : Body = form-data (machi JSON) 7it kayna la photo.
     */
    public function store(EquipementRequest $request)
    {
        // except('photo') : la photo ma-katkhbach direct, khass nkhbiwha f le disque lowel
        $data = $request->safe()->except('photo');

        if ($request->hasFile('photo')) {
            // store('equipements', 'public') : kaykhbi le fichier f storage/app/public/equipements
            // b smiya 3achwa'iya (bach ma ytkerrrouch les noms), w kayrje3 le chemin
            $data['photo'] = $request->file('photo')->store('equipements', 'public');
        }

        // code_inventaire kaytkhle9 bo7do f booted() ila kan khawi
        // etat kayakhod la valeur par défaut f la migration : "disponible"
        $equipement = Equipement::create($data);

        // refresh() : n3awdo n9raw men la base bach ykoun "etat" 3amer (valeur par défaut MySQL)
        $equipement->refresh()->load(['categorie', 'fournisseur', 'localisation']);

        return (new EquipementResource($equipement))
            ->additional(['message' => 'Équipement créé avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/equipements/{equipement}
     * La fiche détaillée m3a ga3 l'historique.
     */
    public function show(Equipement $equipement)
    {
        $equipement->load([
            'categorie',
            'fournisseur',
            'localisation',
            'affectationActive.user',
            'affectationActive.service',
            // Historique : "relation.sous-relation" → kaycharji 7ta l'employé dyal kol affectation
            'affectations.user:id,nom,prenom',     // :id,nom,prenom → ghir had les colonnes (khfif)
            'affectations.service:id,nom',
            'pannes' => fn ($q) => $q->latest('date_declaration'),
            'pannes.technicien:id,nom,prenom',
            'interventions' => fn ($q) => $q->latest('date_intervention'),
            'interventions.technicien:id,nom,prenom',
        ]);

        return new EquipementResource($equipement);
    }

    /**
     * PUT /api/equipements/{equipement}
     * ⚠️ PHP ma-kay9rach les fichiers f PUT → f Postman/React nsifto POST
     *    m3a champ "_method" = "PUT" (Laravel kay-comprendih k PUT).
     */
    public function update(EquipementRequest $request, Equipement $equipement)
    {
        $data = $request->safe()->except('photo');

        if ($request->hasFile('photo')) {
            // Nms7o la photo l9dima men le disque (bach ma ytjem3ouch fichiers ma-mst3mlinch)
            if ($equipement->photo) {
                Storage::disk('public')->delete($equipement->photo);
            }
            $data['photo'] = $request->file('photo')->store('equipements', 'public');
        }

        $equipement->update($data);

        $equipement->load(['categorie', 'fournisseur', 'localisation']);

        return (new EquipementResource($equipement))
            ->additional(['message' => 'Équipement modifié avec succès.']);
    }

    /**
     * DELETE /api/equipements/{equipement}
     * Suppression logique (soft delete) : l'équipement kaytkhebba walakin l'historique kayb9a.
     */
    public function destroy(Equipement $equipement)
    {
        // Ma-nms7ouch équipement 3and chi employé : khass y-restituih lowel
        if ($equipement->etat === Equipement::AFFECTE) {
            return response()->json([
                'message' => "Impossible de supprimer : l'équipement est actuellement affecté. Faites d'abord la restitution.",
            ], 409);
        }

        // delete() m3a SoftDeletes : kay3emmer deleted_at (la photo katb9a l'historique)
        $equipement->delete();

        return response()->json(['message' => 'Équipement supprimé avec succès.']);
    }

    /**
     * PATCH /api/equipements/{equipement}/etat
     * Changer l'état manuellement : disponible, en_maintenance, reforme.
     * "affecte" w "en_panne" ma-msmo7inch hna : kaytbeddlo ghir b les affectations w les pannes.
     */
    public function changerEtat(Request $request, Equipement $equipement)
    {
        $request->validate([
            // Rule::in : ghir had les 3 valeurs
            'etat' => ['required', Rule::in([
                Equipement::DISPONIBLE,
                Equipement::EN_MAINTENANCE,
                Equipement::REFORME,
            ])],
        ], [
            'etat.required' => "L'état est obligatoire.",
            'etat.in' => 'État non autorisé (disponible, en_maintenance ou reforme).',
        ]);

        // Équipement affecté : ma-n9drouch nbeddlo l'état 7ta y-restitua
        if ($equipement->etat === Equipement::AFFECTE) {
            return response()->json([
                'message' => "L'équipement est affecté : faites d'abord la restitution.",
            ], 409);
        }

        // Réformé = mis au rebut : ma-ykhrejch menha
        if ($equipement->etat === Equipement::REFORME) {
            return response()->json([
                'message' => 'Un équipement réformé ne peut plus changer d\'état.',
            ], 409);
        }

        // "etat" machi f $fillable → kanst3mlo forceFill (msmo7 7it validina 9bel)
        $equipement->forceFill(['etat' => $request->etat])->save();

        return (new EquipementResource($equipement))
            ->additional(['message' => "État modifié avec succès."]);
    }
}