export interface Livre {
  id: number;
  titre: string;
  auteur: string;
  prix: number;
  quantite: number;
}

export interface LivrePayload {
  titre: string;
  auteur: string;
  prix: number;
  quantite: number;
}
