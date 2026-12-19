<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    /**
     * GET /api/services
     * Paramètres optionnels :
     *   ?search=compta   → recherche f le nom
     *   ?all=1           → la liste kamla bla pagination (l les <select> f React)
     *   ?per_page=20     → 3adad les éléments f kol page
     */
    public function index(Request $request)
    {
        // query() : nbdaw requête khawya w nzido 3liha les conditions wa7da b wa7da
        // withCount('users') : kayzid colonne "users_count" (3adad les employés) b requête wa7da
        $query = Service::query()->withCount('users');

        // when() : kayzid la condition ghir ila le paramètre kayn (bla if)
        $query->when($request->search, function ($q, $search) {
            $q->where('nom', 'like', "%{$search}%"); // like %...% = kaycherchi f ay blassa f le nom
        });

        $query->orderBy('nom'); // tri alphabétique

        // Liste kamla l les listes déroulantes
        if ($request->boolean('all')) {
            return ServiceResource::collection($query->get());
        }

        // paginate() : kayrje3 ghir page wa7da + infos (total, current_page, last_page...)
        // React ghadi yst3mlhom bach y-affichi la pagination
        $perPage = min($request->integer('per_page', 10), 100); // max 100 bach ma-ytle9ch chi wa7ed 1 million
        return ServiceResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/services
     * ServiceRequest kay-validi 9bel ma ndkhlo l had la méthode.
     */
    public function store(ServiceRequest $request)
    {
        // validated() : ghir les champs li dazo la validation (sécurité)
        $service = Service::create($request->validated());

        // 201 Created : le code HTTP s7i7 mlli kaytkhle9 élément jdid
        return (new ServiceResource($service))
            ->additional(['message' => 'Service créé avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/services/{service}
     * "Route Model Binding" : Laravel kayjib le Service b l'id men l'URL bo7do.
     * Ila ma-kaynch → 404 automatiquement.
     */
    public function show(Service $service)
    {
        $service->loadCount('users'); // loadCount : b7al withCount walakin 3la objet déjà mcharji

        return new ServiceResource($service);
    }

    /**
     * PUT /api/services/{service}
     */
    public function update(ServiceRequest $request, Service $service)
    {
        $service->update($request->validated());

        return (new ServiceResource($service))
            ->additional(['message' => 'Service modifié avec succès.']);
    }

    /**
     * DELETE /api/services/{service}
     */
    public function destroy(Service $service)
    {
        // Protection : ma-nms7ouch service fih employés (bach ma ndi3ouch l'organisation)
        // exists() : requête khfifa, kat-vérifia ghir wach kayn wa7ed au moins
        if ($service->users()->exists()) {
            // 409 Conflict : l'opération kat-contredit l'état actuel dyal les données
            return response()->json([
                'message' => 'Impossible de supprimer : des employés sont rattachés à ce service.',
            ], 409);
        }

        $service->delete();

        return response()->json(['message' => 'Service supprimé avec succès.']);
    }
}