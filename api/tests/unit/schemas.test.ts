// Tests des schémas Zod avec it.each : même test sur un tableau de cas.
import { describe, expect, it } from 'vitest';
import { itemInputSchema, registerSchema } from '../../src/schemas.ts';

describe('itemInputSchema', () => {
  it.each([
    [{ name: 'Mac', category: 'LAPTOP' }, true],
    [{ name: 'X', category: 'LAPTOP' }, false], // nom trop court
    [{ name: 'Casque', category: 'VIDEO' }, false], // catégorie inconnue
    [{ name: 'Casque' }, false], // catégorie absente
  ])('%j -> valide : %s', (input, ok) => {
    expect(itemInputSchema.safeParse(input).success).toBe(ok);
  });
});

describe('registerSchema', () => {
  it('ignore un rôle ADMIN glissé dans le corps (pas d\'affectation de masse)', () => {
    const parsed = registerSchema.parse({
      email: 'a@campus.example',
      name: 'Alice',
      password: 'motdepasse1',
      role: 'ADMIN',
    });
    expect(parsed).not.toHaveProperty('role');
  });
});
