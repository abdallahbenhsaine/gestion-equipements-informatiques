<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LocalisationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $localisation = $this->route('localisation');

        return [
            'batiment' => ['required', 'string', 'max:100'],
            'etage' => ['nullable', 'string', 'max:50'],
            'bureau' => [
                'required', 'string', 'max:100',
                // Unique composé : nefs le bureau ma-ytkerrerch f nefs (bâtiment + étage)
                // where() : kanzido les autres colonnes dyal l'index unique li f la migration
                Rule::unique('localisations')
                    ->where('batiment', $this->batiment)
                    ->where('etage', $this->etage)
                    ->ignore($localisation),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'batiment.required' => 'Le bâtiment est obligatoire.',
            'bureau.required' => 'Le bureau / la salle est obligatoire.',
            'bureau.unique' => 'Cette localisation existe déjà.',
        ];
    }
}