import { createContext, useContext, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, tokenStore } from './api.ts';
import type { User } from './types.ts';

interface AuthValue {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
}
const AuthContext = createContext<AuthValue | null>(null);
const USER_KEY = 'campuspret.user';

function readUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw && tokenStore.get() ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(readUser);
  const store = (r: { accessToken: string; user: User }) => {
    tokenStore.set(r.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(r.user));
    setUser(r.user);
    void qc.invalidateQueries();
  };
  const value: AuthValue = {
    user,
    signIn: async (email, password) => store(await api.login(email, password)),
    signUp: async (name, email, password) => store(await api.register(name, email, password)),
    signOut: () => {
      tokenStore.clear();
      localStorage.removeItem(USER_KEY);
      setUser(null);
      qc.clear();
    },
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth hors de AuthProvider');
  return v;
}
