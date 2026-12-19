<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LicenceRequest extends FormRequest
{
    /**
     * true : le contrôle d'accès kaydar f les routes (role:admin).
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Smiyt le logiciel : ex "Microsoft Office 2024"
            'logiciel' => ['required', 'string', 'max:150'],

            // Clé d'activation : optionnelle (ba3d les licences kaykounou b compte en ligne)
            'cle' => ['nullable', 'string', 'max:255'],

            // 3adad les postes : au moins 1, max 10000 (valeur raisonnable)
            'nb_postes' => ['required', 'integer', 'min:1', 'max:10000'],

            // Date d'expiration : null = licence perpétuelle
            'date_expiration' => ['nullable', 'date'],

            'fournisseur_id' => ['nullable', 'integer', 'exists:fournisseurs,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'logiciel.required' => 'Le nom du logiciel est obligatoire.',
            'logiciel.max' => 'Le nom du logiciel ne doit pas dépasser 150 caractères.',
            'nb_postes.required' => 'Le nombre de postes est obligatoire.',
            'nb_postes.integer' => 'Le nombre de postes doit être un nombre entier.',
            'nb_postes.min' => 'La licence doit couvrir au moins 1 poste.',
            'date_expiration.date' => "La date d'expiration n'est pas valide.",
            'fournisseur_id.exists' => "Le fournisseur choisi n'existe pas.",
        ];
    }
}