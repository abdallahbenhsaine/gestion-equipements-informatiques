<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LocalisationRequest;
use App\Http\Resources\LocalisationResource;
use App\Models\Localisation;
use Illuminate\Http\Request;

class LocalisationController extends Controller
{
    public function index(Request $request)
    {
        $query = Localisation::query()->withCount('equipements');

        // Recherche f 3 colonnes : where(function) kaydir des parenthèses f SQL
        // → WHERE (batiment LIKE ? OR etage LIKE ? OR bureau LIKE ?)
        $query->when($request->search, function ($q, $search) {
            $q->where(function ($sub) use ($search) {
                $sub->where('batiment', 'like', "%{$search}%")
                    ->orWhere('etage', 'like', "%{$search}%")
                    ->orWhere('bureau', 'like', "%{$search}%");
            });
        });

        $query->orderBy('batiment')->orderBy('etage')->orderBy('bureau');

        if ($request->boolean('all')) {
            return LocalisationResource::collection($query->get());
        }

        $perPage = min($request->integer('per_page', 10), 100);
        return LocalisationResource::collection($query->paginate($perPage));
    }

    public function store(LocalisationRequest $request)
    {
        $localisation = Localisation::create($request->validated());

        return (new LocalisationResource($localisation))
            ->additional(['message' => 'Localisation créée avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Localisation $localisation)
    {
        return new LocalisationResource($localisation->loadCount('equipements'));
    }

    public function update(LocalisationRequest $request, Localisation $localisation)
    {
        $localisation->update($request->validated());

        return (new LocalisationResource($localisation))
            ->additional(['message' => 'Localisation modifiée avec succès.']);
    }

    public function destroy(Localisation $localisation)
    {
        if ($localisation->equipements()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer : des équipements se trouvent dans cette localisation.',
            ], 409);
        }

        $localisation->delete();

        return response()->json(['message' => 'Localisation supprimée avec succès.']);
    }
}