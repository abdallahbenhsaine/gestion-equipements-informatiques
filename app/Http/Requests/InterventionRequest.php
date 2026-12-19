<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InterventionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // corrective = réparation dyal panne ; preventive = maintenance programmée (bla panne)
            'type' => ['required', Rule::in(['corrective', 'preventive'])],

            // required_if:type,corrective → obligatoire ila kanet corrective
            'panne_id' => ['nullable', 'required_if:type,corrective', 'integer', 'exists:pannes,id'],

            // required_if:type,preventive → f la préventive khass n3erfo l'équipement direct
            'equipement_id' => [
                'nullable', 'required_if:type,preventive', 'integer',
                Rule::exists('equipements', 'id')->whereNull('deleted_at'),
            ],

            // L'admin y9der y7edded technicien ; le technicien → howa raso (f le contrôleur)
            'technicien_id' => [
                'nullable', 'integer',
                Rule::exists('users', 'id')->where('role', 'technicien'),
            ],

            'diagnostic' => ['nullable', 'string', 'max:2000'],    // chno l9a
            'actions' => ['required', 'string', 'max:2000'],       // chno dar (obligatoire)
            'pieces_remplacees' => ['nullable', 'string', 'max:1000'],
            'cout' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'duree' => ['nullable', 'integer', 'min:1', 'max:10000'],   // b les minutes
            'date_intervention' => ['nullable', 'date', 'before_or_equal:now'],
        ];
    }

    public function messages(): array
    {
        return [
            'type.required' => "Le type d'intervention est obligatoire.",
            'type.in' => 'Le type doit être corrective ou preventive.',
            'panne_id.required_if' => 'La panne est obligatoire pour une intervention corrective.',
            'panne_id.exists' => "La panne choisie n'existe pas.",
            'equipement_id.required_if' => "L'équipement est obligatoire pour une intervention préventive.",
            'equipement_id.exists' => "L'équipement choisi n'existe pas.",
            'technicien_id.exists' => "Cet utilisateur n'est pas un technicien.",
            'actions.required' => 'Les actions réalisées sont obligatoires.',
            'cout.numeric' => 'Le coût doit être un nombre.',
            'cout.min' => 'Le coût ne peut pas être négatif.',
            'duree.integer' => 'La durée doit être un nombre entier (en minutes).',
            'date_intervention.before_or_equal' => "La date d'intervention ne peut pas être dans le futur.",
        ];
    }
}