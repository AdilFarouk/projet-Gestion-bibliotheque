import type { Livre, LivrePayload } from '../types/livre';

const API_URL = 'http://127.0.0.1:8000/api/livres';

const defaultHeaders = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

export const livreApi = {
  async getAll(): Promise<Livre[]> {
    const response = await fetch(API_URL, { headers: defaultHeaders });
    if (!response.ok) throw new Error('Erreur lors du chargement des livres.');
    const json = await response.json();
    return Array.isArray(json) ? json : json.data;
  },

  async create(payload: LivrePayload): Promise<Livre> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || "Erreur lors de l'ajout du livre.");
    }
    const json = await response.json();
    return json.data ?? json;
  },

  async update(id: number, payload: LivrePayload): Promise<Livre> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: defaultHeaders,
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Erreur lors de la modification.');
    }
    const json = await response.json();
    return json.data ?? json;
  },

  async remove(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: defaultHeaders,
    });
    if (!response.ok) throw new Error('Erreur lors de la suppression.');
  },
};
