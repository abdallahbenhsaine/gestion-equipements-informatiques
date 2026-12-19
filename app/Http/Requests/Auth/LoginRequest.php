<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    // authorize() : wach msmo7 had la requête ? true = ay wa7ed (7it le login public)
    public function authorize(): bool
    {
        return true;
    }

    // rules() : les règles de validation
    public function rules(): array
    {
        return [
            'email' => ['required', 'email'],               // obligatoire w format email s7i7
            'password' => ['required', 'string', 'min:6'],  // obligatoire, au moins 6 caractères
        ];
    }

    // messages() : messages b le français (blast les messages anglais par défaut)
    public function messages(): array
    {
        return [
            'email.required' => "L'adresse email est obligatoire.",
            'email.email' => "L'adresse email n'est pas valide.",
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.min' => 'Le mot de passe doit contenir au moins 6 caractères.',
        ];
    }
}