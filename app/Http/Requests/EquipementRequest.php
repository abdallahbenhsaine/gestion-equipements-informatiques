<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EquipementRequest extends FormRequest
{
    /**
     * true : le contrôle d'accès kaydar f les routes (role:admin).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Les règles de validation (ajout + modification).
     * ⚠️ Ma-kaynch "etat" hna : l'état kaytbeddel ghir b la logique métier
     * (affectation, panne, ou la route "changer l'état").
     */
    public function rules(): array
    {
        // L'équipement li kayt-modifia (null f l'ajout)
        $equipement = $this->route('equipement');

        return [
            // Optionnel : ila khawi, le modèle kay-génériyih (INV-2026-0001)
            'code_inventaire' => [
                'nullable', 'string', 'max:50',
                Rule::unique('equipements', 'code_inventaire')->ignore($equipement),
            ],

            // Numéro de série dyal le fabricant : unique ila kan 3amer
            'numero_serie' => [
                'nullable', 'string', 'max:100',
                Rule::unique('equipements', 'numero_serie')->ignore($equipement),
            ],

            'marque' => ['required', 'string', 'max:100'],
            'modele' => ['required', 'string', 'max:100'],
            'caracteristiques' => ['nullable', 'string'],

            // date : format valide (2026-12-18) ; before_or_equal:today → ma-ykounch achat f l'avenir
            'date_achat' => ['nullable', 'date', 'before_or_equal:today'],

            // numeric + min:0 : prix positif ; max : 9a3 decimal(10,2) f la migration
            'prix_achat' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],

            // after_or_equal:date_achat : la garantie ma-tkounch 9bel la date d'achat
            'date_fin_garantie' => ['nullable', 'date', 'after_or_equal:date_achat'],

            // image : jpg, png, gif, webp... ; max:2048 = 2 Mo (b les kilo-octets)
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],

            // exists:table,colonne : l'id khasso ykoun kayn f la base
            'categorie_id' => ['required', 'integer', 'exists:categories,id'],
            'fournisseur_id' => ['nullable', 'integer', 'exists:fournisseurs,id'],
            'localisation_id' => ['nullable', 'integer', 'exists:localisations,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'code_inventaire.unique' => "Ce code d'inventaire est déjà utilisé.",
            'numero_serie.unique' => 'Ce numéro de série est déjà utilisé.',
            'marque.required' => 'La marque est obligatoire.',
            'modele.required' => 'Le modèle est obligatoire.',
            'date_achat.date' => "La date d'achat n'est pas valide.",
            'date_achat.before_or_equal' => "La date d'achat ne peut pas être dans le futur.",
            'prix_achat.numeric' => 'Le prix doit être un nombre.',
            'prix_achat.min' => 'Le prix ne peut pas être négatif.',
            'date_fin_garantie.after_or_equal' => "La fin de garantie doit être après la date d'achat.",
            'photo.image' => 'Le fichier doit être une image.',
            'photo.mimes' => 'La photo doit être au format JPG, PNG ou WEBP.',
            'photo.max' => 'La photo ne doit pas dépasser 2 Mo.',
            'categorie_id.required' => 'La catégorie est obligatoire.',
            'categorie_id.exists' => "La catégorie choisie n'existe pas.",
            'fournisseur_id.exists' => "Le fournisseur choisi n'existe pas.",
            'localisation_id.exists' => "La localisation choisie n'existe pas.",
        ];
    }
}