// Authentification par jeton JWT (en-tête Authorization: Bearer ...) et rôles.
import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '../generated/prisma/client.ts';
import { AppError } from '../lib/errors.ts';

export interface AuthUser {
  id: number;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Variable JWT_SECRET non définie');
  return secret;
}

export function signAccessToken(user: AuthUser): string {
  return jwt.sign({ role: user.role }, jwtSecret(), {
    subject: String(user.id),
    algorithm: 'HS256',
    expiresIn: '1h',
  });
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'UNAUTHORIZED', "Jeton d'accès manquant");
  }
  try {
    const payload = jwt.verify(token, jwtSecret(), { algorithms: ['HS256'] });
    if (typeof payload === 'string') throw new Error('charge utile inattendue');
    req.user = { id: Number(payload.sub), role: payload.role as Role };
  } catch {
    throw new AppError(401, 'UNAUTHORIZED', 'Jeton invalide ou expiré');
  }
  next();
};

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Non authentifié');
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, 'FORBIDDEN', 'Rôle insuffisant pour cette action');
    }
    next();
  };
}
