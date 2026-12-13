// Contrat d'API CampusPrêt (section 1.4) : types partagés par le client.
export type Role = 'STUDENT' | 'ADMIN';
export type Category = 'LAPTOP' | 'CAMERA' | 'AUDIO';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
}

export interface Item {
  id: number;
  name: string;
  category: Category;
  available: boolean; // vrai s'il n'a aucun prêt en cours
}

export interface Loan {
  id: number;
  userId: number;
  itemId: number;
  dueAt: string; // ISO 8601, 7 jours après le début du prêt
  returnedAt: string | null;
}

// Enveloppe de pagination de GET /items.
export interface Page<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Format unique des erreurs : { "error": { "code", "message", "details" } }.
export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}
