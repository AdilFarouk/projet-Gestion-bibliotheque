<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PatchLivreRequest extends FormRequest
{
   
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'titre'    => 'sometimes|required|string|max:255',
            'auteur'   => 'sometimes|required|string|max:150',
            'prix'     => 'sometimes|required|numeric|min:0',
            'quantite' => 'sometimes|required|integer|min:0',
        ];
    }
}
