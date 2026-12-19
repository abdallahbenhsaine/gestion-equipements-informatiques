<?php

namespace App\Models;

use App\Traits\LogsActivity; 
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Equipement extends Model
{
    // SoftDeletes : delete() kay3emmer deleted_at bla ma yms7 la ligne,
    // w les requêtes normales kay-ignoriw les équipements "supprimés" automatiquement
    use SoftDeletes, LogsActivity; 

    // Constantes dyal les états : nst3mlohom f le code blast ma nkteb les chaînes (bla fautes de frappe)
    public const DISPONIBLE = 'disponible';
    public const AFFECTE = 'affecte';
    public const EN_PANNE = 'en_panne';
    public const EN_MAINTENANCE = 'en_maintenance';
    public const REFORME = 'reforme';

    // "etat" machi f fillable : kaytbeddel ghir b la logique métier (affectation, panne...)
    protected $fillable = [
        'code_inventaire', 'numero_serie', 'marque', 'modele', 'caracteristiques',
        'date_achat', 'prix_achat', 'date_fin_garantie', 'photo',
        'categorie_id', 'fournisseur_id', 'localisation_id',
    ];

    protected function casts(): array
    {
        return [
            'date_achat' => 'date',          // objet Carbon → n9dro n7sbo b les dates (ex : diffInDays)
            'date_fin_garantie' => 'date',
            'prix_achat' => 'decimal:2',     // dima b 2 chiffres après la virgule
        ];
    }
        /**
     * booted() : kat-exécuta mlli le modèle kaytcharja.
     * Hna kanzido "événement" : 9bel kol création (creating), ila code_inventaire khawi,
     * kankhel9oh automatiquement → l'admin ma-y7tajch ykteb le code b yeddo.
     */
    protected static function booted(): void
    {
        static::creating(function (Equipement $equipement) {
            if (empty($equipement->code_inventaire)) {
                $equipement->code_inventaire = self::genererCodeInventaire();
            }
        });
    }

    /**
     * Kat-génériya le code suivant : INV-2026-0001, INV-2026-0002...
     * Le compteur kayrje3 l 0001 f kol 3am jdid.
     */
    public static function genererCodeInventaire(): string
    {
        $prefixe = 'INV-' . now()->year . '-';   // ex : "INV-2026-"

        // Kanjibo l'akhir code dyal had l'3am
        // withTrashed() : n-comptiw 7ta les équipements soft-deleted (sinon y9der ytkerrer le code)
        $dernierCode = self::withTrashed()
            ->where('code_inventaire', 'like', $prefixe . '%')
            ->orderByDesc('code_inventaire')
            ->value('code_inventaire');           // value() : kayrje3 ghir la valeur dyal colonne wa7da

        // substr(..., -4) : l'akhir 4 chiffres ("0007") → intval → 7 → +1 = 8
        $numero = $dernierCode ? intval(substr($dernierCode, -4)) + 1 : 1;

        // str_pad : kaykemmel b les zéros 3la limen → 8 → "0008"
        return $prefixe . str_pad($numero, 4, '0', STR_PAD_LEFT);
    }

    // ---------- Relations ----------

    public function categorie()
    {
        return $this->belongsTo(Categorie::class);
    }

    public function fournisseur()
    {
        return $this->belongsTo(Fournisseur::class);
    }

    public function localisation()
    {
        return $this->belongsTo(Localisation::class);
    }

    // Historique complet, l'akhir howa lowel
    public function affectations()
    {
        return $this->hasMany(Affectation::class)->latest('date_affectation');
    }

    // hasOne + whereNull : l'affectation en cours (li ma-trej3atch)
    public function affectationActive()
    {
        return $this->hasOne(Affectation::class)->whereNull('date_retour');
    }

    public function pannes()
    {
        return $this->hasMany(Panne::class);
    }

    public function interventions()
    {
        return $this->hasMany(Intervention::class);
    }

    // belongsToMany : relation plusieurs-à-plusieurs via la table pivot "equipement_licence"
    // withPivot : bach n9raw la colonne supplémentaire date_installation
    public function licences()
    {
        return $this->belongsToMany(Licence::class)
                    ->withPivot('date_installation')
                    ->withTimestamps();
    }

    // ---------- Helpers ----------

    // true ila la garantie ghadi tsali f les X jours jayin
    public function garantieExpireBientot(int $jours = 30): bool
    {
        return $this->date_fin_garantie
            && $this->date_fin_garantie->isFuture()
            && $this->date_fin_garantie->diffInDays(now()) <= $jours;
    }
}