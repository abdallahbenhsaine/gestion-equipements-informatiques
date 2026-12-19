<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    // Libellés lisibles dyal les rôles (l'affichage f React)
    private const ROLES = [
        'admin' => 'Administrateur',
        'technicien' => 'Technicien',
        'employe' => 'Employé',
    ];

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'nom_complet' => $this->nom_complet,   // l'accesseur getNomCompletAttribute() f le modèle
            'email' => $this->email,
            'telephone' => $this->telephone,
            'role' => $this->role,
            'role_libelle' => self::ROLES[$this->role] ?? $this->role,
            'actif' => $this->actif,
            'service_id' => $this->service_id,
            'service' => new ServiceResource($this->whenLoaded('service')),
            // 3adad les équipements li 3endo daba (ghir ila derna withCount)
            'nb_equipements' => $this->whenCounted('affectations'),
            'created_at' => $this->created_at?->format('d/m/Y'),
            // ⚠️ password ma-kaytl3ch : machi f had la liste, w zid 3la dak $hidden f le modèle
        ];
    }
}