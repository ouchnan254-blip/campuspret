import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './config';
import { ApiError } from './client';
import { asyncCache } from '../storage/cache';
import { networkFirst } from '../storage/offline';
import { useAuth } from '../features/auth';

export const useItems = () =>
  useQuery({
    queryKey: ['items'],
    queryFn: () => networkFirst(asyncCache, 'items', () => api.listItems()),
    retry: (n, e) => n < 2 && !(e instanceof ApiError && e.kind === 'http'),
  });

// « Mes prêts » : copie hors ligne, clé propre à l'utilisateur.
export const useMyLoans = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['loans', user?.id],
    enabled: !!user,
    queryFn: () => networkFirst(asyncCache, `loans:${user!.id}`, () => api.myLoans()),
    retry: (n, e) => n < 2 && !(e instanceof ApiError && e.kind === 'http'),
  });
};

function useInvalidate() {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ['items'] }),
    qc.invalidateQueries({ queryKey: ['loans'] }),
  ]);
}

export const useBorrow = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: api.borrow, onSettled: invalidate });
};

export const useReturn = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: api.returnLoan, onSettled: invalidate });
};
