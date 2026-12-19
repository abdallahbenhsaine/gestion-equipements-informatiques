<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * GET /api/users
     * Filtres : ?search=  ?role=technicien  ?service_id=1  ?actif=1  ?all=1  ?per_page=
     */
    public function index(Request $request)
    {
        // withCount avec condition : n-comptiw ghir les affectations EN COURS (date_retour null)
        // 'affectations as affectations_count' : smiya li kat-tsab9 m3a whenCounted('affectations')
        $query = User::query()
            ->with('service')
            ->withCount(['affectations' => fn ($q) => $q->whereNull('date_retour')]);

        $query->when($request->search, function ($q, $search) {
            $q->where(function ($sub) use ($search) {
                $sub->where('nom', 'like', "%{$search}%")
                    ->orWhere('prenom', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        });

        $query->when($request->role, fn ($q, $role) => $q->where('role', $role));
        $query->when($request->service_id, fn ($q, $id) => $q->where('service_id', $id));

        // has('actif') : 7it "0" kat3tabar khawya f when() → kan-vérifiw b has()
        if ($request->has('actif')) {
            $query->where('actif', $request->boolean('actif'));
        }

        $query->orderBy('nom')->orderBy('prenom');

        if ($request->boolean('all')) {
            return UserResource::collection($query->get());
        }

        $perPage = min($request->integer('per_page', 10), 100);

        return UserResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/users
     */
    public function store(UserRequest $request)
    {
        $data = $request->validated();

        $user = new User();

        // "role" w "actif" machi f $fillable (protection) → forceFill
        // Msmo7 hna 7it : 1) ghir l'admin li kaywsel l had la route  2) les données validées
        // Le mot de passe kayt-hacha bo7do b cast "hashed" f le modèle
        $user->forceFill([
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'email' => $data['email'],
            'telephone' => $data['telephone'] ?? null,
            'password' => $data['password'],
            'role' => $data['role'],
            'service_id' => $data['service_id'] ?? null,
            'actif' => $data['actif'] ?? true,   // ?? : par défaut compte actif
        ])->save();

        return (new UserResource($user->load('service')))
            ->additional(['message' => 'Utilisateur créé avec succès.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * GET /api/users/{user}
     */
    public function show(User $user)
    {
        $user->load('service')
             ->loadCount(['affectations' => fn ($q) => $q->whereNull('date_retour')]);

        return new UserResource($user);
    }

    /**
     * PUT /api/users/{user}
     */
    public function update(UserRequest $request, User $user)
    {
        $data = $request->validated();

        // L'admin ma-y9derch y-désactivi rasso wla y7eyed 3la rasso le rôle admin
        // (sinon y9der ybloqui l'application kamla)
        if ($user->id === auth('api')->id()) {
            if (($data['actif'] ?? true) === false || $data['role'] !== 'admin') {
                return response()->json([
                    'message' => 'Vous ne pouvez pas désactiver votre propre compte ni retirer votre rôle admin.',
                ], 409);
            }
        }

        // Le mot de passe : ghir ila tkteb wa7ed jdid
        // unset() : kan7eydoh men le tableau bach ma-n-écrasiwch l'ancien b null
        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->forceFill($data)->save();

        return (new UserResource($user->load('service')))
            ->additional(['message' => 'Utilisateur modifié avec succès.']);
    }

    /**
     * DELETE /api/users/{user}
     */
    public function destroy(User $user)
    {
        // Ma-ymkench l'admin yms7 rasso
        if ($user->id === auth('api')->id()) {
            return response()->json([
                'message' => 'Vous ne pouvez pas supprimer votre propre compte.',
            ], 409);
        }

        // Employé 3endo équipements : khass y-restituihom lowel
        if ($user->affectations()->whereNull('date_retour')->exists()) {
            return response()->json([
                'message' => "Impossible de supprimer : l'utilisateur possède encore des équipements. Faites d'abord la restitution.",
            ], 409);
        }

        // Ila 3endo historique (pannes, interventions...), l'7el l'a7san howa la désactivation
        if ($user->pannesDeclarees()->exists() || $user->pannesAssignees()->exists()) {
            return response()->json([
                'message' => "Impossible de supprimer : cet utilisateur a un historique de pannes. Désactivez plutôt son compte.",
            ], 409);
        }

        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé avec succès.']);
    }
}