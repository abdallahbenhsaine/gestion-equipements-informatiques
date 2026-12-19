<?php

// Le fichier de config kayrje3 tableau wa7ed : kolchi khasso ykoun dakhel "return [ ... ];"
return [

    // ---------- Valeurs par défaut ----------
    'defaults' => [
        // Guard par défaut = "api" (JWT) : auth()->user() kaykhdem direct b token
        'guard' => env('AUTH_GUARD', 'api'),
        // Le "broker" li kaygéré la réinitialisation dyal les mots de passe
        'passwords' => env('AUTH_PASSWORD_BROKER', 'users'),
    ],

    // ---------- Guards : kifach kayt-vérifia l'utilisateur ----------
    'guards' => [
        // Guard "web" : b les sessions (pages Blade), nkhelliwh 7it Laravel kay7tajo
        'web' => [
            'driver' => 'session',
            'provider' => 'users',
        ],

        // Guard "api" : b token JWT f header "Authorization: Bearer <token>"
        // stateless = bla session, mzyan l React
        'api' => [
            'driver' => 'jwt',
            'provider' => 'users',
        ],
    ],

    // ---------- Providers : mnin kayjibo les utilisateurs ----------
    'providers' => [
        'users' => [
            'driver' => 'eloquent',  // kay9ra men la base b Eloquent
            'model' => env('AUTH_MODEL', App\Models\User::class),
        ],
    ],

    // ---------- Réinitialisation dyal le mot de passe ----------
    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table' => env('AUTH_PASSWORD_RESET_TOKEN_TABLE', 'password_reset_tokens'),
            'expire' => 60,    // le lien kaysali mn b3d 60 minutes
            'throttle' => 60,  // khass tsenna 60 secondes 9bel ma tsifet demande jdida
        ],
    ],

    // Ch7al mn second 9bel ma y3awed ytleb confirmation dyal le mot de passe (3 heures)
    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800),

];