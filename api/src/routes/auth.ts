// Routes /api/v1/auth : inscription, connexion, profil courant.
import { Router } from 'express';
import argon2 from 'argon2';
import { prisma } from '../db.ts';
import { AppError, notFound } from '../lib/errors.ts';
import { toUserDto } from '../lib/dto.ts';
import { requireAuth, signAccessToken } from '../middleware/auth.ts';
import { loginSchema, registerSchema } from '../schemas.ts';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const { email, name, password } = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'E-mail déjà utilisé');
  const passwordHash = await argon2.hash(password); // argon2id par défaut
  const user = await prisma.user.create({ data: { email, name, passwordHash } });
  res.status(201).json({
    accessToken: signAccessToken(user),
    user: toUserDto(user),
  });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user ? await argon2.verify(user.passwordHash, password) : false;
  if (!user || !valid) {
    // même message dans les deux cas : on ne révèle pas si l'e-mail existe
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Identifiants incorrects');
  }
  res.json({ accessToken: signAccessToken(user), user: toUserDto(user) });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) throw notFound('Utilisateur');
  res.json(toUserDto(user));
});
