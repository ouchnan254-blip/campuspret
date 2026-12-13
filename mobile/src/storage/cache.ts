// Copie locale des données non sensibles (AsyncStorage non chiffré : suffisant ici,
// seuls les prêts de l'utilisateur et le catalogue public y sont copiés).
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Cache {
  write(key: string, data: unknown): Promise<void>;
  read<T>(key: string, maxAgeMs: number): Promise<{ data: T; savedAt: number } | null>;
}

export const asyncCache: Cache = {
  async write(key, data) {
    await AsyncStorage.setItem(`cache:${key}`, JSON.stringify({ savedAt: Date.now(), data }));
  },
  async read<T>(key: string, maxAgeMs: number) {
    const raw = await AsyncStorage.getItem(`cache:${key}`);
    if (!raw) return null;
    const entry = JSON.parse(raw) as { savedAt: number; data: T };
    return Date.now() - entry.savedAt > maxAgeMs ? null : entry;
  },
  
};

export async function clearCache(keys: string[]) {
  await AsyncStorage.multiRemove(keys.map((k) => `cache:${k}`));
}
