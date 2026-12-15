<?php

namespace App\Services;

use App\DTO\CreateLivreDTO;
use App\DTO\UpdateLivreDTO;
use App\Models\Livre;
use Illuminate\Database\Eloquent\Collection;

class LivreService
{
    public function listerTous(): Collection
    {
        return Livre::all();
    }

    public function trouverParId(int $id): ?Livre
    {
        return Livre::find($id);
    }

    public function creer(CreateLivreDTO $dto): Livre
    {
        return Livre::create($dto->toArray());
    }

    public function mettreAJour(Livre $livre, UpdateLivreDTO $dto): Livre
    {
        $livre->update($dto->toArray());
        return $livre->fresh();
    }

    public function supprimer(Livre $livre): void
    {
        $livre->delete();
    }
}
