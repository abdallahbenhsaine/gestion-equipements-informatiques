<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategorieRequest;
use App\Http\Resources\CategorieResource;
use App\Models\Categorie;
use Illuminate\Http\Request;

class CategorieController extends Controller
{
    /**
     * GET /api/categories
     * Paramètres optionnels f l'URL :
     *   ?search=pc     → recherche f le nom
     *   ?all=1         → la liste kamla bla pagination (l <select> f formulaire dyal l'équipement)
     *   ?per_page=20   → 3adad les catégories f kol page (par défaut 10)
     */
    public function index(Request $request)
    {
        // query() : nbdaw requête khawya w nzido 3liha les conditions
        // withCount('equipements') : kayzid "equipements_count" b requête SQL wa7da (bla boucle)
        $query = Categorie::query()->withCount('equipements');

        // when() : la condition kat-zad ghir ila "search" kayn w machi khawi
        $query->when($request->search, function ($q, $search) {
            // LIKE %...% : kaycherchi le texte f ay blassa f le nom
            $q->where('nom', 'like', "%{$search}%");
        });

        // Tri alphabétique 3la 7sab le nom
        $query->orderBy('nom');

        // ?all=1 → kanrje3o kolchi bla pagination
        // boolean() : kay7awel "1", "true", "on" l true
        if ($request->boolean('all')) {
            return CategorieResource::collection($query->get());
        }

        // Pagination : page wa7da + infos (total, current_page, last_page...) l React
        // min(..., 100) : max 100 f la page bach ma-y-surchargich chi wa7ed le serveur
        $perPage = min($request->integer('per_page', 10), 100);

        return CategorieResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/categories
     * CategorieRequest kay-validi les données 9bel ma ndkhlo hna.
     * Ila kanet chi erreur → 422 automatiquement, w had la méthode ma-kat-exécutach.
     */
    public function store(CategorieRequest $request)
    {
        // validated() : ghir les champs li dazo la validation (nom, description)
        // create() : kaydir INSERT f la base (les champs khasshom ykounou f $fillable)
        $categorie = Categorie::create($request->validated());

        // additional() : nzido "message" l le JSON
        // 201 Created : le code HTTP s7i7 mlli kaytkhle9 élément jdid
        return (new CategorieResource($categorie))
            ->additional(['message' => 'Catégorie créée avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/categories/{categorie}
     * Route Model Binding : Laravel kayjib la catégorie b l'id li f l'URL bo7do.
     * Ila ma-kanetch → 404 automatiquement.
     * ⚠️ Smiya dyal la variable ($categorie) khassha ttsab9 m3a le paramètre {categorie} f la route.
     */
    public function show(Categorie $categorie)
    {
        // loadCount() : b7al withCount walakin 3la objet déjà mcharji
        $categorie->loadCount('equipements');

        return new CategorieResource($categorie);
    }

    /**
     * PUT /api/categories/{categorie}
     */
    public function update(CategorieRequest $request, Categorie $categorie)
    {
        // update() : kaydir UPDATE ghir 3la les champs validés
        $categorie->update($request->validated());

        return (new CategorieResource($categorie))
            ->additional(['message' => 'Catégorie modifiée avec succès.']);
    }

    /**
     * DELETE /api/categories/{categorie}
     */
    public function destroy(Categorie $categorie)
    {
        // F la migration dyal equipements derna restrictOnDelete() 3la categorie_id :
        // MySQL kayrefusi ymse7 catégorie fiha équipements → erreur 500.
        // Donc kan-vérifiw 9bel w kanrje3o message wad7.
        // withTrashed() : kan-comptiw 7ta les équipements soft-deleted (ba9in f la base)
        // exists() : requête khfifa, kat-vérifia ghir wach kayn wa7ed au moins
        if ($categorie->equipements()->withTrashed()->exists()) {
            // 409 Conflict : l'opération ma-mumkinach f l'état actuel dyal les données
            return response()->json([
                'message' => 'Impossible de supprimer : cette catégorie contient des équipements.',
            ], 409);
        }

        $categorie->delete();

        return response()->json(['message' => 'Catégorie supprimée avec succès.']);
    }
}