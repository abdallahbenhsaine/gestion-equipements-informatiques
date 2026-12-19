<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PanneRequest extends FormRequest
{
    /**
     * true : ay utilisateur connecté y9der y-déclari panne.
     * Le contrôle "employé ghir 3la équipement dyalo" kaydar f le contrôleur.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // L'équipement khasso ykoun kayn w machi soft-deleted
            'equipement_id' => [
                'required', 'integer',
                Rule::exists('equipements', 'id')->whereNull('deleted_at'),
            ],

            // Résumé court dyal la panne : "PC ma-kaycharjich"
            'titre' => ['required', 'string', 'max:150'],

            // Détails : min:10 bach l'employé ykteb chi 7aja mfida (machi "khasser")
            'description' => ['required', 'string', 'min:10', 'max:2000'],

            // Nefs les valeurs dyal l'enum f la migration
            'priorite' => ['nullable', Rule::in(['basse', 'moyenne', 'haute', 'urgente'])],
        ];
    }

    public function messages(): array
    {
        return [
            'equipement_id.required' => "L'équipement est obligatoire.",
            'equipement_id.exists' => "L'équipement choisi n'existe pas.",
            'titre.required' => 'Le titre est obligatoire.',
            'titre.max' => 'Le titre ne doit pas dépasser 150 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.min' => 'La description doit contenir au moins 10 caractères.',
            'priorite.in' => 'La priorité doit être : basse, moyenne, haute ou urgente.',
        ];
    }
}