// Stratégie « réseau d'abord » : on ne masque par le cache que les pannes de
// TRANSPORT (réseau absent, délai dépassé). Une erreur HTTP (401, 403, 404...)
// se propage telle quelle : servir une copie locale serait trompeur.
import { ApiError } from '../api/client';
import type { Cache } from './cache';

const ONE_DAY = 24 * 60 * 60 * 1000;

export interface Sourced<T> {
  data: T;
  source: 'network' | 'cache';
  savedAt: number;
}

export async function networkFirst<T>(
  cache: Cache,
  key: string,
  fetcher: () => Promise<T>,
  maxAgeMs = ONE_DAY,
): Promise<Sourced<T>> {
  try {
    const data = await fetcher();
    await cache.write(key, data); // copie pour la prochaine coupure
    return { data, source: 'network', savedAt: Date.now() };
  } catch (e) {
    if (e instanceof ApiError && (e.kind === 'network' || e.kind === 'timeout')) {
      const copy = await cache.read<T>(key, maxAgeMs);
      if (copy) return { data: copy.data, source: 'cache', savedAt: copy.savedAt };
    }
    throw e;
  }
}
