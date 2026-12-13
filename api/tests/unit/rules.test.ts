// Test unitaire de la règle « 2 prêts en cours au plus » (fonction pure).
import { describe, expect, it } from 'vitest';
import { canBorrow, computeDueAt, MAX_ACTIVE_LOANS } from '../../src/lib/rules.ts';

describe('règle des 2 prêts au plus', () => {
  it.each([
    [0, true],
    [1, true],
    [2, false], // le troisième prêt est refusé
    [3, false],
  ])('avec %i prêt(s) en cours, canBorrow vaut %s', (active, expected) => {
    expect(canBorrow(active)).toBe(expected);
  });

  it('la limite est bien de 2', () => {
    expect(MAX_ACTIVE_LOANS).toBe(2);
  });
});

describe('durée du prêt', () => {
  it('l\'échéance tombe 7 jours après le début', () => {
    const start = new Date('2026-12-14T10:00:00.000Z');
    expect(computeDueAt(start).toISOString()).toBe('2026-12-21T10:00:00.000Z');
  });
});
