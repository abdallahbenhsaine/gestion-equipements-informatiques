<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RestitutionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // L'affectation li kat-restitua (men la route /affectations/{affectation}/restituer)
        $affectation = $this->route('affectation');

        return [
            // La date de retour ma-tkounch 9bel la date d'affectation, w ma-tkounch f l'avenir
            'date_retour' => [
                'nullable', 'date', 'before_or_equal:today',
                'after_or_equal:' . $affectation->date_affectation->format('Y-m-d'),
            ],

            // L'état li rje3 bih l'équipement : ex "Bon état", "Écran rayé"
            'etat_retour' => ['nullable', 'string', 'max:100'],

            // true : l'équipement rje3 khasser → kaywelli "en_panne" blast "disponible"
            'en_panne' => ['sometimes', 'boolean'],

            'observation' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'date_retour.after_or_equal' => "La date de retour doit être après la date d'affectation.",
            'date_retour.before_or_equal' => 'La date de retour ne peut pas être dans le futur.',
        ];
    }
}