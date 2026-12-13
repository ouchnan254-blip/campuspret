// Le jeton d'accès vit dans SecureStore (Keychain iOS / Keystore Android),
// JAMAIS dans AsyncStorage (non chiffré, présent dans les sauvegardes).
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'campuspret.accessToken';

export interface SecureBackend {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/** Date d'expiration (secondes) lue dans la charge utile du JWT, sans vérifier la signature. */
export function jwtExpiry(token: string): number | null {
  try {
    const part = token.split('.')[1] ?? '';
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = (JSON.parse(json) as { exp?: number }).exp;
    return typeof exp === 'number' ? exp : null;
  } catch {
    return null;
  }
}

export function createTokenStore(
  backend: SecureBackend = SecureStore,
  now: () => number = Date.now,
) {
  return {
    save: (token: string) => backend.setItemAsync(TOKEN_KEY, token),
    clear: () => backend.deleteItemAsync(TOKEN_KEY),
    /** Renvoie le jeton, ou null (et l'efface) s'il expire dans moins de 30 s. */
    async getValid(): Promise<string | null> {
      const token = await backend.getItemAsync(TOKEN_KEY);
      if (!token) return null;
      const exp = jwtExpiry(token);
      if (exp === null || exp * 1000 - now() < 30_000) {
        await backend.deleteItemAsync(TOKEN_KEY);
        return null;
      }
      return token;
    },
  };
}

export const tokenStore = createTokenStore();
