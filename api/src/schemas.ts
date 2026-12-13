// Schémas Zod : validation des entrées (corps, paramètres, chaîne de requête).
import { z } from 'zod';

const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

// Le rôle n'est volontairement pas dans ce schéma : l'inscription crée
// toujours un STUDENT (pas d'affectation de masse).
export const registerSchema = z.object({
  email: z.email('E-mail invalide'),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(8, '8 caractères minimum').max(128),
});

export const loginSchema = z.object({
  email: z.email('E-mail invalide'),
  password: z.string().min(1),
});

export const categorySchema = z.enum(['LAPTOP', 'CAMERA', 'AUDIO']);

export const itemInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: categorySchema,
});

export const listQuerySchema = z.object({
  category: z.preprocess(emptyToUndefined, categorySchema.optional()),
  q: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
