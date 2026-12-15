<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreLivreRequest extends FormRequest
{
   
    public function authorize(): bool
    {
        return true;
    }

   
    public function rules(): array
    {
        return [
            'titre'    => 'required|string|max:255',
            'auteur'   => 'required|string|max:150',
            'prix'     => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
        ];
    }
}
