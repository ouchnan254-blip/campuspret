// Client typé : en-tête Bearer, délai maximal, traduction du format d'erreur commun.
export type ApiErrorKind = 'http' | 'network' | 'timeout';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number;
  readonly code: string;
  constructor(kind: ApiErrorKind, message: string, status = 0, code = kind.toUpperCase()) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

export interface ClientOptions {
  baseUrl: string;
  getToken: () => Promise<string | null>;
  onUnauthorized: () => void;
  timeoutMs?: number;
}

export function createApiClient({ baseUrl, getToken, onUnauthorized, timeoutMs = 8000 }: ClientOptions) {
  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    if (init.body) headers.set('Content-Type', 'application/json');
    const token = await getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(`${baseUrl}${path}`, { ...init, headers, signal: controller.signal });
    } catch {
      if (controller.signal.aborted) {
        throw new ApiError('timeout', `Pas de réponse après ${timeoutMs} ms`);
      }
      throw new ApiError('network', 'Réseau indisponible');
    } finally {
      clearTimeout(timer);
    }

    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const e = (body as { error?: { code?: string; message?: string } } | null)?.error;
      if (res.status === 401) onUnauthorized();
      throw new ApiError('http', e?.message ?? `HTTP ${res.status}`, res.status, e?.code ?? 'HTTP_ERROR');
    }
    return body as T;
  }
  return { request };
}

// Message affichable pour chaque erreur.
export function userMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Une erreur inattendue est survenue.';
  if (err.kind === 'network') return 'Pas de connexion';
  if (err.kind === 'timeout') return 'Le serveur met trop de temps à répondre';
  switch (err.code) {
    case 'LOAN_LIMIT': return 'Vous avez déjà 2 prêts en cours';
    case 'ITEM_UNAVAILABLE': return "Cet objet n'est pas disponible.";
    case 'INVALID_CREDENTIALS': return 'E-mail ou mot de passe incorrect.';
    case 'FORBIDDEN': return "Vous n'avez pas le droit d'effectuer cette action.";
    case 'UNAUTHORIZED': return 'Session expirée : reconnectez-vous.';
    default: return 'Erreur du serveur. Réessayez plus tard.';
  }
}
