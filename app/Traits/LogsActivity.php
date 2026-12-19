<?php

namespace App\Traits;

use App\Models\ActivityLog;

/**
 * Trait = bloc de code n9dro nzidouh l bzaf dyal les classes (bla héritage).
 * Ay modèle fih "use LogsActivity;" kaywelli kaysajjel les actions dyalo bo7do.
 */
trait LogsActivity
{
    /**
     * Laravel kay-exécuti automatiquement ay méthode smitha "boot" + smiyt le trait
     * (bootLogsActivity) mlli le modèle kaytcharja.
     */
    public static function bootLogsActivity(): void
    {
        // L'événement Eloquent => l'action li katkhba f la base
        $evenements = [
            'created' => 'creation',
            'updated' => 'modification',
            'deleted' => 'suppression',
        ];

        foreach ($evenements as $evenement => $action) {
            // registerModelEvent : kayzid "écouteur" 3la l'événement (b7al static::created(...))
            static::registerModelEvent($evenement, function ($model) use ($action) {
                ActivityLog::create([
                    // auth('api')->id() : l'utilisateur connecté ; null ila kan seeder wla commande
                    'user_id' => auth('api')->id(),
                    'action' => $action,
                    // class_basename : "App\Models\Equipement" → "Equipement"
                    'modele' => class_basename($model),
                    'modele_id' => $model->getKey(),
                    'adresse_ip' => request()->ip(),
                ]);
            });
        }
    }
}