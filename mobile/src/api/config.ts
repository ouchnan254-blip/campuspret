import { createApiClient } from './client';
import type { Category, Item, Loan, Page, User } from './types';
import { tokenStore } from '../storage/tokenStore';

// Metro remplace process.env.EXPO_PUBLIC_API_URL par sa valeur au regroupement :
// l'écrire en entier, sans déstructuration. Voir .env.example pour chaque cible.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

const { request } = createApiClient({
  baseUrl: API_URL,
  getToken: () => tokenStore.getValid(),
  onUnauthorized: () => void tokenStore.clear(), // jeton expiré ou révoqué
});

export const api = {
  listItems: (category?: Category) =>
    request<Page<Item>>(`/items?limit=100${category ? `&category=${category}` : ''}`),
  borrow: (itemId: number) => request<unknown>(`/items/${itemId}/loans`, { method: 'POST' }),
  myLoans: () => request<Loan[]>('/me/loans'),
  returnLoan: (id: number) => request<Loan>(`/loans/${id}/return`, { method: 'POST' }),
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: User }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    }),
  me: () => request<User>('/auth/me'),
};
