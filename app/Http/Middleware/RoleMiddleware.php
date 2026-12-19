<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Utilisation f les routes : ->middleware('role:admin')
     *                          wla ->middleware('role:admin,technicien')
     *
     * ...$roles : "variadic" → Laravel kay9sem "admin,technicien" w kay3tihom k tableau ['admin', 'technicien']
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = auth('api')->user();

        // Sécurité zayda : ila ma-kaynch utilisateur (normalement "auth:api" kayvérifi 9bel)
        if (! $user) {
            return response()->json(['message' => 'Non authentifié.'], 401);
        }

        // Compte désactivé mn b3d ma khda token → nrefusiw direct (ma-ntsennawch 7ta ysali le token)
        if (! $user->actif) {
            return response()->json(['message' => 'Votre compte est désactivé.'], 403);
        }

        // hasRole() hiya la méthode li ktebna f le modèle User
        if (! $user->hasRole(...$roles)) {
            // 403 : connecté walakin ma-3endouch le droit
            return response()->json([
                'message' => "Accès refusé : vous n'avez pas les droits nécessaires.",
            ], 403);
        }

        // $next($request) : kaydouz la requête l middleware li mn b3d / le contrôleur
        return $next($request);
    }
}