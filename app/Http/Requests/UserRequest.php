<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserRequest extends FormRequest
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
        // L'utilisateur li kayt-modifia (PUT /api/users/{user}), null f l'ajout
        $user = $this->route('user');

        // isMethod('post') : true f l'ajout, false f la modification
        $creation = $this->isMethod('post');

        return [
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],

            // unique f users.email ; ignore($user) : f la modification ma-n-comptiwch l'utilisateur raso
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user)],

            'telephone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s.]+$/'],

            // F l'ajout : obligatoire. F la modification : optionnel
            // (ila khawi, le mot de passe l9dim kayb9a)
            'password' => [$creation ? 'required' : 'nullable', 'string', 'min:6'],

            // Rule::in : ghir had les 3 rôles (nefs l'enum f la migration)
            'role' => ['required', Rule::in(['admin', 'technicien', 'employe'])],

            'service_id' => ['nullable', 'integer', 'exists:services,id'],

            // boolean : kay9bel true/false, 1/0, "1"/"0"
            'actif' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prénom est obligatoire.',
            'email.required' => "L'email est obligatoire.",
            'email.email' => "L'email n'est pas valide.",
            'email.unique' => 'Cet email est déjà utilisé.',
            'telephone.regex' => "Le numéro de téléphone n'est pas valide.",
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.min' => 'Le mot de passe doit contenir au moins 6 caractères.',
            'role.required' => 'Le rôle est obligatoire.',
            'role.in' => 'Le rôle doit être admin, technicien ou employe.',
            'service_id.exists' => "Le service choisi n'existe pas.",
            'actif.boolean' => 'Le champ actif doit être vrai ou faux.',
        ];
    }
}