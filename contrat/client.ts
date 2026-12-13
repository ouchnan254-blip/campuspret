// Client fetch typé. json-server renvoie un tableau brut et des id en chaînes ;
// l'API réelle renvoie { data, total, page, limit } : toItemPage absorbe l'écart.
import type { ApiErrorBody, Category, Item, Page } from './types.ts';

const API_URL = process.env.API_URL ?? 'http://localhost:3001';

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

export function toItemPage(body: unknown): Page<Item> {
  const page = Array.isArray(body)
    ? { data: body as Item[], total: body.length, page: 1, limit: body.length }
    : (body as Page<Item>);
  if (!Array.isArray(page?.data)) throw new Error('Réponse inattendue du serveur');
  return { ...page, data: page.data.map((i) => ({ ...i, id: Number(i.id) })) };
}

export async function fetchItems(category?: Category): Promise<Page<Item>> {
  const url = new URL('/items', API_URL);
  if (category) url.searchParams.set('category', category);
  const response = await fetch(url);
  if (!response.ok) {
    // fetch ne rejette PAS sur une réponse 404 ou 500 : on teste response.ok.
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body?.error.code ?? 'HTTP_ERROR',
      body?.error.message ?? `HTTP ${response.status}`,
    );
  }
  return toItemPage(await response.json());
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const page = await fetchItems('LAPTOP');
  console.log(`${page.total} objet(s) :`, page.data.map((i) => i.name));
}
