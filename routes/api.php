<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AffectationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EquipementController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\FournisseurController;
use App\Http\Controllers\Api\InterventionController;
use App\Http\Controllers\Api\LicenceController;
use App\Http\Controllers\Api\LocalisationController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PanneController;
use App\Http\Controllers\Api\ProfilController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// ================= Routes publiques =================
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// ================= Routes protégées (JWT) =================
Route::middleware('auth:api')->group(function () {

    // ---------- Ga3 les utilisateurs connectés ----------
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/refresh', [AuthController::class, 'refresh']);

    Route::put('/profil', [ProfilController::class, 'update']);
    Route::put('/profil/mot-de-passe', [ProfilController::class, 'changerMotDePasse']);

    Route::get('/mes-equipements', [AffectationController::class, 'mesEquipements']);

    Route::apiResource('pannes', PanneController::class)->only(['index', 'store', 'show']);

    // Notifications ("tout-lire" 9bel "{id}" bach ma-yt-comprendach k id)
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/tout-lire', [NotificationController::class, 'toutMarquerLues']);
    Route::patch('/notifications/{id}/lue', [NotificationController::class, 'marquerLue']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);

    // ---------- Admin seulement ----------
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('services', ServiceController::class);
        Route::apiResource('categories', CategorieController::class)
            ->parameters(['categories' => 'categorie']);
        Route::apiResource('localisations', LocalisationController::class);
        Route::apiResource('fournisseurs', FournisseurController::class);
        Route::apiResource('users', UserController::class);

        Route::apiResource('equipements', EquipementController::class)
            ->except(['index', 'show']);
        Route::patch('equipements/{equipement}/etat', [EquipementController::class, 'changerEtat']);

        Route::apiResource('affectations', AffectationController::class)
            ->only(['index', 'store', 'show']);
        Route::post('affectations/{affectation}/restituer', [AffectationController::class, 'restituer']);

        Route::patch('pannes/{panne}/assigner', [PanneController::class, 'assigner']);

        Route::apiResource('licences', LicenceController::class);
        Route::post('licences/{licence}/equipements', [LicenceController::class, 'installer']);
        Route::delete('licences/{licence}/equipements/{equipement}', [LicenceController::class, 'desinstaller']);

        // Exports
        // prefix('exports') : kayzid "exports/" 9bel kol route f le groupe
        Route::prefix('exports')->group(function () {
            Route::get('equipements/pdf', [ExportController::class, 'equipementsPdf']);
            Route::get('equipements/excel', [ExportController::class, 'equipementsExcel']);
            Route::get('affectations/{affectation}/fiche', [ExportController::class, 'ficheRemise']);
            Route::get('interventions/pdf', [ExportController::class, 'interventionsPdf']);
            Route::get('interventions/excel', [ExportController::class, 'interventionsExcel']);
        });

        // Journal d'activité
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    });

    // ---------- Admin + Technicien ----------
    Route::middleware('role:admin,technicien')->group(function () {
        Route::get('/dashboard', DashboardController::class);

        Route::apiResource('equipements', EquipementController::class)
            ->only(['index', 'show']);

        Route::patch('pannes/{panne}/statut', [PanneController::class, 'changerStatut']);

        Route::apiResource('interventions', InterventionController::class)
            ->only(['index', 'store', 'show']);
    });
});