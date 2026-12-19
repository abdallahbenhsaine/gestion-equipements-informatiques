<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfilController extends Controller
{
    /**
     * PUT /api/profil
     * Modifier mes informations.
     * ⚠️ Ma-kaynch role, actif, service_id : l'utilisateur ma-y9derch ybeddelhom l rasso.
     */
    public function update(Request $request)
    {
        $user = auth('api')->user();

        $data = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            // ignore($user->id) : l'email dyalo raso ma-kay-comptach "déjà utilisé"
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'telephone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s.]+$/'],
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prénom est obligatoire.',
            'email.required' => "L'email est obligatoire.",
            'email.email' => "L'email n'est pas valide.",
            'email.unique' => 'Cet email est déjà utilisé.',
            'telephone.regex' => "Le numéro de téléphone n'est pas valide.",
        ]);

        // update() : had les 4 champs kaynin f $fillable → msmo7
        $user->update($data);

        return (new UserResource($user->load('service')))
            ->additional(['message' => 'Profil mis à jour avec succès.']);
    }

    /**
     * PUT /api/profil/mot-de-passe
     * Body : { "mot_de_passe_actuel": "...", "password": "...", "password_confirmation": "..." }
     */
    public function changerMotDePasse(Request $request)
    {
        $request->validate([
            // current_password:api : kay-vérifia belli le mot de passe actuel s7i7
            // (sécurité : ila chi wa7ed khda PC m7loul, ma-y9derch ybeddel le mot de passe)
            'mot_de_passe_actuel' => ['required', 'current_password:api'],

            // confirmed : khass ykoun champ "password_confirmation" b nefs la valeur
            // different : le jdid ma-ykounch nefs l9dim
            'password' => ['required', 'string', 'min:6', 'confirmed', 'different:mot_de_passe_actuel'],
        ], [
            'mot_de_passe_actuel.required' => 'Le mot de passe actuel est obligatoire.',
            'mot_de_passe_actuel.current_password' => 'Le mot de passe actuel est incorrect.',
            'password.required' => 'Le nouveau mot de passe est obligatoire.',
            'password.min' => 'Le nouveau mot de passe doit contenir au moins 6 caractères.',
            'password.confirmed' => 'La confirmation ne correspond pas.',
            'password.different' => "Le nouveau mot de passe doit être différent de l'actuel.",
        ]);

        // Le cast "hashed" f le modèle kay-hachi bo7do
        auth('api')->user()->update(['password' => $request->password]);

        return response()->json(['message' => 'Mot de passe modifié avec succès.']);
    }
}