<?php

namespace App\DTO;

class CreateLivreDTO
{
    public function __construct(
        public readonly string $titre,
        public readonly string $auteur,
        public readonly float $prix,
        public readonly int $quantite
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            titre: $data['titre'],
            auteur: $data['auteur'],
            prix: (float) $data['prix'],
            quantite: (int) $data['quantite']
        );
    }

    public function toArray(): array
    {
        return [
            'titre'    => $this->titre,
            'auteur'   => $this->auteur,
            'prix'     => $this->prix,
            'quantite' => $this->quantite,
        ];
    }
}
