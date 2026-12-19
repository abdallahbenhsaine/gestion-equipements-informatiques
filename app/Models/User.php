<?php

namespace App\Models;

use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

// implements JWTSubject : obligatoire bach JWT y9der ykhle9 token l had l'utilisateur
class User extends Authenticatable implements JWTSubject
{
    
    use HasFactory, Notifiable, LogsActivity; // Notifiable : bach nsifto notifications (garantie, pannes...)

    // $fillable : les colonnes li msmo7 y3emrohom b create()/update() (protection "mass assignment")
    // role w actif machi hna : bach ma-y9derch utilisateur ybeddel rôle dyalo b requête
    protected $fillable = [
        'nom', 'prenom', 'email', 'telephone', 'password', 'service_id',
    ];

    // $hidden : ma-kaytl3ouch f JSON li kayrje3 l React (sécurité)
    protected $hidden = ['password', 'remember_token'];

    // casts : conversion automatique dyal les types
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',  // kay-hachi l mot de passe bo7do f save, ma-n7tajouch Hash::make
            'actif' => 'boolean',    // MySQL kaykhebbi 0/1 → PHP kayrje3 true/false
        ];
    }

    // ---------- Méthodes JWT ----------

    // L'identifiant li kaytkhba f token (claim "sub") = id dyal user
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    // Données supplémentaires f token : nzido le rôle bach React y3erfo bla requête zayda
    public function getJWTCustomClaims()
    {
        return ['role' => $this->role];
    }

    // ---------- Relations ----------

    // belongsTo : user kayntami l service wa7ed (users.service_id → services.id)
    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    // hasMany : user 3endo bzaf dyal affectations (historique)
    public function affectations()
    {
        return $this->hasMany(Affectation::class);
    }

    // Les pannes li déclara had l'utilisateur
    // 2ème paramètre = smiya dyal la clé étrangère (7it machi "user_id")
    public function pannesDeclarees()
    {
        return $this->hasMany(Panne::class, 'declarant_id');
    }

    // Les pannes li affectées l had le technicien
    public function pannesAssignees()
    {
        return $this->hasMany(Panne::class, 'technicien_id');
    }

    // ---------- Helpers ----------

    // Accesseur : $user->nom_complet → "Alami Ahmed"
    public function getNomCompletAttribute(): string
    {
        return "{$this->nom} {$this->prenom}";
    }

    // Vérifier le rôle facilement : $user->hasRole('admin', 'technicien')
    public function hasRole(string ...$roles): bool
    {
        return in_array($this->role, $roles);
    }
}