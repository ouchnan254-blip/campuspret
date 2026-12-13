// Tests unitaires des middlewares d'authentification, avec des doublures.
import { describe, expect, it, vi } from 'vitest';
import type { Request, Response } from 'express';
import {
  requireAuth,
  requireRole,
  signAccessToken,
} from '../../src/middleware/auth.ts';
import { AppError } from '../../src/lib/errors.ts';

// Fabrique une fausse requête Express avec un en-tête Authorization éventuel.
function fakeReq(authorization?: string, user?: Request['user']): Request {
  return {
    user,
    get: (name: string) => (name === 'Authorization' ? authorization : undefined),
  } as unknown as Request;
}
const res = {} as Response;

describe('requireAuth', () => {
  it('renseigne req.user à partir d\'un jeton valide', () => {
    const token = signAccessToken({ id: 42, role: 'ADMIN' });
    const req = fakeReq(`Bearer ${token}`);
    const next = vi.fn();
    requireAuth(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toEqual({ id: 42, role: 'ADMIN' });
  });

  it('lève une 401 sans en-tête ou avec un jeton falsifié', () => {
    expect(() => requireAuth(fakeReq(), res, vi.fn())).toThrow(AppError);
    const forged = `${signAccessToken({ id: 1, role: 'STUDENT' })}x`;
    expect(() => requireAuth(fakeReq(`Bearer ${forged}`), res, vi.fn()))
      .toThrow(expect.objectContaining({ status: 401 }));
  });
});

describe('requireRole', () => {
  const onlyAdmins = requireRole('ADMIN');

  // Fourni : test modèle (préparer, agir, vérifier).
  it('laisse passer un rôle autorisé', () => {
    const next = vi.fn();
    onlyAdmins(fakeReq(undefined, { id: 1, role: 'ADMIN' }), res, next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('lève une 403 pour un étudiant', () => {
    const next = vi.fn();
    const req = fakeReq(undefined, { id: 2, role: 'STUDENT' });
    expect(() => onlyAdmins(req, res, next)).toThrow(
      expect.objectContaining({ status: 403, code: 'FORBIDDEN' }),
    );
    expect(next).not.toHaveBeenCalled();
  });
});
