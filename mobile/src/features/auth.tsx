import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../api/config';
import type { User } from '../api/types';
import { tokenStore } from '../storage/tokenStore';

interface AuthValue {
  user: User | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  // Au démarrage : relit le jeton dans SecureStore et restaure la session.
  useEffect(() => {
    (async () => {
      try {
        if (await tokenStore.getValid()) setUser(await api.me());
      } catch {
        // hors ligne ou jeton refusé : l'utilisateur reste déconnecté
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const value: AuthValue = {
    user,
    ready,
    async signIn(email, password) {
      const r = await api.login(email, password);
      await tokenStore.save(r.accessToken); // jeton dans SecureStore
      setUser(r.user);
      void qc.invalidateQueries();
    },
    async signOut() {
      await tokenStore.clear();
      setUser(null);
      qc.removeQueries({ queryKey: ['loans'] });
    },
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth hors de AuthProvider');
  return v;
}
