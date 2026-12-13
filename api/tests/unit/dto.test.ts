// Les DTO publics ne doivent jamais exposer le hachage du mot de passe,
// et « available » se déduit des prêts en cours.
import { describe, expect, it } from 'vitest';
import { toItemDto, toUserDto } from '../../src/lib/dto.ts';

describe('DTO', () => {
  it('toUserDto retire passwordHash et sérialise la date', () => {
    const dto = toUserDto({
      id: 1,
      email: 'lea@campus.example',
      name: 'Léa',
      role: 'STUDENT',
      passwordHash: '$argon2id$v=19$...',
      createdAt: new Date('2026-11-07T10:00:00Z'),
    });
    expect(dto).not.toHaveProperty('passwordHash');
    expect(dto.createdAt).toBe('2026-11-07T10:00:00.000Z');
  });

  const base = {
    id: 3,
    name: 'Caméra',
    category: 'CAMERA' as const,
    createdAt: new Date(),
  };

  it('toItemDto : disponible quand aucun prêt n\'est en cours', () => {
    const dto = toItemDto({ ...base, loans: [] });
    expect(dto.available).toBe(true);
    expect(dto).not.toHaveProperty('loans');
  });

  it('toItemDto : indisponible quand un prêt est en cours', () => {
    expect(toItemDto({ ...base, loans: [{ id: 9 }] }).available).toBe(false);
  });
});
