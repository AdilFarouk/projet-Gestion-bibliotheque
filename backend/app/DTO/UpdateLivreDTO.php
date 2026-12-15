<?php

namespace App\DTO;

class UpdateLivreDTO
{
    public function __construct(
        public readonly ?string $titre = null,
        public readonly ?string $auteur = null,
        public readonly ?float $prix = null,
        public readonly ?int $quantite = null,
        private readonly array $presentFields = []
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            titre: $data['titre'] ?? null,
            auteur: $data['auteur'] ?? null,
            prix: isset($data['prix']) ? (float) $data['prix'] : null,
            quantite: isset($data['quantite']) ? (int) $data['quantite'] : null,
            presentFields: array_keys($data)
        );
    }

    public function toArray(): array
    {
        $result = [];

        if (in_array('titre', $this->presentFields, true)) {
            $result['titre'] = $this->titre;
        }
        if (in_array('auteur', $this->presentFields, true)) {
            $result['auteur'] = $this->auteur;
        }
        if (in_array('prix', $this->presentFields, true)) {
            $result['prix'] = $this->prix;
        }
        if (in_array('quantite', $this->presentFields, true)) {
            $result['quantite'] = $this->quantite;
        }

        return $result;
    }
}
