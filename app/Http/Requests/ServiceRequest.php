<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ServiceRequest extends FormRequest
{
    // L'accès kaytcontrolla f les routes (middleware role:admin), donc hna true
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // $this->route('service') : le service li kayt-modifia (f PUT /api/services/{service})
        // F l'ajout (POST) kayrje3 null
        $service = $this->route('service');

        return [
            'nom' => [
                'required',
                'string',
                'max:100',  // nefs la taille li f la migration (string('nom', 100))
                // unique f table services, colonne nom
                // ignore($service) : f la modification, ma-n-comptiwch le service raso
                // (sinon "Comptabilité" → "Comptabilité" ghadi y9ol "déjà utilisé")
                Rule::unique('services', 'nom')->ignore($service),
            ],
            'description' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom du service est obligatoire.',
            'nom.max' => 'Le nom ne doit pas dépasser 100 caractères.',
            'nom.unique' => 'Ce service existe déjà.',
        ];
    }
}