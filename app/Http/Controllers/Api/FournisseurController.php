<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\FournisseurRequest;
use App\Http\Resources\FournisseurResource;
use App\Models\Fournisseur;
use Illuminate\Http\Request;

class FournisseurController extends Controller
{
    /**
     * GET /api/fournisseurs
     * Paramètres optionnels f l'URL :
     *   ?search=dell   → recherche f raison sociale, contact w email
     *   ?all=1         → la liste kamla bla pagination (l <select> f formulaire dyal l'équipement)
     *   ?per_page=20   → 3adad les fournisseurs f kol page (par défaut 10)
     */
    public function index(Request $request)
    {
        // withCount([...]) : 2 compteurs (equipements_count, licences_count) f requête SQL wa7da
        $query = Fournisseur::query()->withCount(['equipements', 'licences']);

        // when() : la condition kat-zad ghir ila "search" kayn
        $query->when($request->search, function ($q, $search) {
            // where(function) : kaydir des parenthèses f SQL :
            // WHERE (raison_sociale LIKE ? OR contact LIKE ? OR email LIKE ?)
            $q->where(function ($sub) use ($search) {
                $sub->where('raison_sociale', 'like', "%{$search}%")
                    ->orWhere('contact', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        });

        // Tri alphabétique
        $query->orderBy('raison_sociale');

        // ?all=1 → kolchi bla pagination
        if ($request->boolean('all')) {
            return FournisseurResource::collection($query->get());
        }

        // Pagination ; min(..., 100) : max 100 f la page
        $perPage = min($request->integer('per_page', 10), 100);

        return FournisseurResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/fournisseurs
     * FournisseurRequest kay-validi 9bel ; ila kanet erreur → 422 automatiquement.
     */
    public function store(FournisseurRequest $request)
    {
        // validated() : ghir les champs li dazo la validation
        $fournisseur = Fournisseur::create($request->validated());

        // 201 Created : élément jdid tkhle9
        return (new FournisseurResource($fournisseur))
            ->additional(['message' => 'Fournisseur créé avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/fournisseurs/{fournisseur}
     * Route Model Binding : Laravel kayjib le fournisseur b l'id ; ila ma-kaynch → 404.
     */
    public function show(Fournisseur $fournisseur)
    {
        $fournisseur->loadCount(['equipements', 'licences']);

        return new FournisseurResource($fournisseur);
    }

    /**
     * PUT /api/fournisseurs/{fournisseur}
     */
    public function update(FournisseurRequest $request, Fournisseur $fournisseur)
    {
        $fournisseur->update($request->validated());

        return (new FournisseurResource($fournisseur))
            ->additional(['message' => 'Fournisseur modifié avec succès.']);
    }

    /**
     * DELETE /api/fournisseurs/{fournisseur}
     */
    public function destroy(Fournisseur $fournisseur)
    {
        // Ma-kanblokiwch : f les migrations derna nullOnDelete 3la fournisseur_id
        // → les équipements w les licences kayb9aw, w fournisseur_id kayrje3 NULL.
        $fournisseur->delete();

        return response()->json(['message' => 'Fournisseur supprimé avec succès.']);
    }
}