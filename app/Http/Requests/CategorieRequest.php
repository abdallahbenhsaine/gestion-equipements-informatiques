<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategorieRequest extends FormRequest
{
    /**
     * authorize() : wach msmo7 l l'utilisateur ydir had la requête ?
     * true 7it le contrôle dyal l'accès kaydar f les routes (middleware role:admin).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * rules() : les règles de validation (kat-appliqua f l'ajout POST w la modification PUT).
     */
    public function rules(): array
    {
        // $this->route('categorie') : la catégorie li kayt-modifia (PUT /api/categories/{categorie})
        // F l'ajout (POST) ma-kaynch paramètre → kayrje3 null
        $categorie = $this->route('categorie');

        return [
            'nom' => [
                'required',     // obligatoire
                'string',       // texte
                'max:100',      // nefs la taille dyal la colonne f la migration : string('nom', 100)
                // unique f table "categories", colonne "nom" : ma-ykounouch 2 catégories b nefs smiya
                // ignore($categorie) : f la modification, ma-n-comptiwch la catégorie rasha
                // (sinon ila 3awedti sauvegarder "Imprimante" bla tbdil → "existe déjà")
                Rule::unique('categories', 'nom')->ignore($categorie),
            ],
            'description' => [
                'nullable',     // optionnel : y9der ykoun khawi
                'string',
            ],
        ];
    }

    /**
     * messages() : les messages d'erreur b le français (React ghadi y-affichihom ta7t les champs).
     */
    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom de la catégorie est obligatoire.',
            'nom.string' => 'Le nom doit être un texte.',
            'nom.max' => 'Le nom ne doit pas dépasser 100 caractères.',
            'nom.unique' => 'Cette catégorie existe déjà.',
            'description.string' => 'La description doit être un texte.',
        ];
    }
}