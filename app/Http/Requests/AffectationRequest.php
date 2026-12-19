<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AffectationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // L'équipement khasso ykoun kayn w machi soft-deleted
            // Rule::exists(...)->whereNull('deleted_at') : kay-ignori les équipements supprimés
            'equipement_id' => [
                'required', 'integer',
                Rule::exists('equipements', 'id')->whereNull('deleted_at'),
            ],

            // required_without:service_id : obligatoire ila ma-kaynch service_id
            // → khass au moins wa7ed : employé WLA service (wla bjoj)
            'user_id' => ['nullable', 'required_without:service_id', 'integer', 'exists:users,id'],
            'service_id' => ['nullable', 'required_without:user_id', 'integer', 'exists:services,id'],

            // Ila ma-tsifetch, le contrôleur kay7et la date dyal lyoum
            'date_affectation' => ['nullable', 'date', 'before_or_equal:today'],

            'observation' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'equipement_id.required' => "L'équipement est obligatoire.",
            'equipement_id.exists' => "L'équipement choisi n'existe pas.",
            'user_id.required_without' => 'Choisissez un employé ou un service.',
            'service_id.required_without' => 'Choisissez un employé ou un service.',
            'user_id.exists' => "L'employé choisi n'existe pas.",
            'service_id.exists' => "Le service choisi n'existe pas.",
            'date_affectation.before_or_equal' => "La date d'affectation ne peut pas être dans le futur.",
        ];
    }
}