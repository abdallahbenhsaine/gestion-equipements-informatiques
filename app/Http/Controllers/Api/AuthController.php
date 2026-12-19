<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    /**
     * POST /api/login
     * Kay-vérifia email + mot de passe, w kayrje3 token JWT.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        // validated() : kayrje3 ghir les champs li dazo la validation (email, password)
        $credentials = $request->validated();

        // attempt() : kaycherchi l'utilisateur b l'email, kay9aren le mot de passe m3a le hash,
        // w ila kan s7i7 kayrje3 token JWT ; sinon kayrje3 false
        // auth('api') : nkhdmo b guard "api" (driver jwt) li configurina f config/auth.php
        $token = auth('api')->attempt($credentials);

        if (! $token) {
            // 401 Unauthorized : les identifiants ghaltin
            // Ma-kangoulouch wach l'email wla le mot de passe li ghalet (sécurité : ma n3awnouch l'attaquant)
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        // L'utilisateur li tconnecta daba
        $user = auth('api')->user();

        // Compte désactivé par l'admin → n-annuliw le token li tkhle9 w nrefusiw
        if (! $user->actif) {
            auth('api')->logout(); // kay7et le token f la "blacklist" → ma-yb9ach valide
            // 403 Forbidden : l'identité s7i7a walakin l'accès mamnou3
            return response()->json([
                'message' => 'Votre compte est désactivé. Contactez l\'administrateur.',
            ], 403);
        }

        return $this->reponseAvecToken($token);
    }

    /**
     * GET /api/me
     * Kayrje3 les informations dyal l'utilisateur connecté (React kay7tajha mlli kaytcharja la page).
     */
    public function me(): JsonResponse
    {
        // load('service') : kaycharji la relation service bach React y-affichi smiyt le service
        $user = auth('api')->user()->load('service');

        return response()->json($user);
    }

    /**
     * POST /api/logout
     * Kay-invalidi le token : 7ta ila b9a 3and React, ma-yb9ach ykhdem.
     */
    public function logout(): JsonResponse
    {
        auth('api')->logout();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    /**
     * POST /api/refresh
     * Kay3ti token jdid 9bel ma ysali l9dim (par défaut le token kaysali mn b3d 60 minutes).
     * L'ancien token kaydkhel f la blacklist.
     */
    public function refresh(): JsonResponse
    {
        $token = auth('api')->refresh();

        return $this->reponseAvecToken($token);
    }

    /**
     * Méthode privée : nefs le format dyal la réponse f login w refresh (bla répétition dyal le code).
     */
    private function reponseAvecToken(string $token): JsonResponse
    {
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer', // React ghadi ysifto f header : "Authorization: Bearer <token>"
            // getTTL() = durée de vie b les minutes → × 60 = b les secondes
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => auth('api')->user()->load('service'),
        ]);
    }
}