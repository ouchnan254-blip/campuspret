// Client typé de l'API /api/v1 ; traduit le format d'erreur commun en ApiError.
import type { Category, Item, Loan, Page, User } from './types.ts';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const TOKEN_KEY = 'campuspret.token';
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body) headers.set('Content-Type', 'application/json');
  const token = tokenStore.get();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Réseau indisponible');
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const e = (body as { error?: { code?: string; message?: string } } | null)?.error;
    throw new ApiError(res.status, e?.code ?? 'HTTP_ERROR', e?.message ?? `HTTP ${res.status}`);
  }
  return body as T;
}

export const api = {
  listItems: (category?: Category) =>
    request<Page<Item>>(`/items?limit=100${category ? `&category=${category}` : ''}`),
  getItem: (id: number) => request<Item>(`/items/${id}`),
  borrow: (itemId: number) => request<unknown>(`/items/${itemId}/loans`, { method: 'POST' }),
  myLoans: () => request<Loan[]>('/me/loans'),
  returnLoan: (id: number) => request<Loan>(`/loans/${id}/return`, { method: 'POST' }),
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: User }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ accessToken: string; user: User }>('/auth/register', {
      method: 'POST', body: JSON.stringify({ name, email, password }),
    }),
};

// Message lisible pour chaque erreur de l'API.
export function userMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Une erreur inattendue est survenue.';
  switch (err.code) {
    case 'LOAN_LIMIT': return 'Vous avez déjà 2 prêts en cours';
    case 'ITEM_UNAVAILABLE': return "Cet objet n'est pas disponible.";
    case 'INVALID_CREDENTIALS': return 'E-mail ou mot de passe incorrect.';
    case 'EMAIL_TAKEN': return 'Cette adresse e-mail est déjà utilisée.';
    case 'FORBIDDEN': return "Vous n'avez pas le droit d'effectuer cette action.";
    case 'ALREADY_RETURNED': return 'Cet objet a déjà été rendu.';
    case 'VALIDATION_ERROR': return 'Certaines informations sont invalides.';
    case 'NOT_FOUND': return "Cet élément n'existe pas.";
    case 'UNAUTHORIZED': return 'Votre session a expiré : reconnectez-vous.';
    case 'NETWORK': return 'Réseau indisponible. Réessayez dans un instant.';
    default: return 'Erreur du serveur. Réessayez plus tard.';
  }
}
