import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api.ts';
import type { Category } from './types.ts';

export const keys = {
  items: ['items'] as const,
  list: (c?: Category) => ['items', 'list', c ?? 'ALL'] as const,
  detail: (id: number) => ['items', 'detail', id] as const,
  loans: ['loans'] as const,
};

export const useItems = (category?: Category) =>
  useQuery({
    queryKey: keys.list(category),
    queryFn: () => api.listItems(category),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const useItem = (id: number) =>
  useQuery({
    queryKey: keys.detail(id),
    queryFn: () => api.getItem(id),
    enabled: Number.isInteger(id) && id > 0,
    retry: false,
  });

export const useMyLoans = (enabled: boolean) =>
  useQuery({ queryKey: keys.loans, queryFn: api.myLoans, enabled });

// Après un emprunt ou un retour : on invalide la liste des objets
// (disponibilité) et « Mes prêts », réussite ou non, pour resynchroniser.
function useInvalidate() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: keys.items }),
      qc.invalidateQueries({ queryKey: keys.loans }),
    ]);
}

export function useBorrow() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: api.borrow, onSettled: invalidate });
}

export function useReturn() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: api.returnLoan, onSettled: invalidate });
}
