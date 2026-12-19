<?php

// namespace : khasso ytsab9 m3a le dossier app/Http/Requests
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FournisseurRequest extends FormRequest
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
     * rules() : les règles de validation (ajout POST + modification PUT).
     */
    public function rules(): array
    {
        return [
            // Smiya officielle dyal la société : obligatoire, max 150 (nefs la migration)
            // Machi unique : y9der ykoun 2 fournisseurs b smiya 9riba (filiales...)
            'raison_sociale' => ['required', 'string', 'max:150'],

            // Smiyt la personne li kantwasslo m3aha : optionnel
            'contact' => ['nullable', 'string', 'max:100'],

            // regex : ghir chiffres, +, -, espaces w points → ex : "+212 5 22 00 00 00"
            // Ma-derna 'numeric' 7it kayrefusi "+" w les espaces
            'telephone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s.]+$/'],

            // email : kay-vérifia le format (xxx@yyy.zz)
            'email' => ['nullable', 'email', 'max:255'],

            'adresse' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * messages() : les messages d'erreur b le français (React ghadi y-affichihom ta7t les champs).
     */
    public function messages(): array
    {
        return [
            'raison_sociale.required' => 'La raison sociale est obligatoire.',
            'raison_sociale.max' => 'La raison sociale ne doit pas dépasser 150 caractères.',
            'contact.max' => 'Le nom du contact ne doit pas dépasser 100 caractères.',
            'telephone.regex' => "Le numéro de téléphone n'est pas valide.",
            'telephone.max' => 'Le téléphone ne doit pas dépasser 20 caractères.',
            'email.email' => "L'adresse email n'est pas valide.",
            'adresse.max' => "L'adresse ne doit pas dépasser 255 caractères.",
        ];
    }
}