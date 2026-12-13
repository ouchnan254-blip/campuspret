// Routes de prêt : retour d'un objet (/loans/:id/return) et prêts de l'utilisateur.
import { Router } from 'express';
import { prisma } from '../db.ts';
import { AppError, notFound } from '../lib/errors.ts';
import { toLoanWithItemDto } from '../lib/dto.ts';
import { requireAuth } from '../middleware/auth.ts';
import { idParamSchema } from '../schemas.ts';

export const loansRouter = Router();
export const meRouter = Router();

loansRouter.post('/:id/return', requireAuth, async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const loan = await prisma.loan.findUnique({ where: { id } });
  if (!loan) throw notFound('Prêt');
  // 403 et non 401 : l'utilisateur est bien authentifié, mais n'a pas le droit.
  if (loan.userId !== req.user!.id) {
    throw new AppError(403, 'FORBIDDEN', "Ce prêt n'est pas le vôtre");
  }
  if (loan.returnedAt) {
    throw new AppError(409, 'ALREADY_RETURNED', 'Objet déjà rendu');
  }
  const updated = await prisma.loan.update({
    where: { id },
    data: { returnedAt: new Date() },
    include: { item: true },
  });
  res.json(toLoanWithItemDto(updated));
});

meRouter.get('/loans', requireAuth, async (req, res) => {
  const loans = await prisma.loan.findMany({
    where: { userId: req.user!.id },
    include: { item: true },
    orderBy: { createdAt: 'desc' },
  });
  // Prêts en cours d'abord, puis l'historique.
  loans.sort((a, b) => Number(a.returnedAt !== null) - Number(b.returnedAt !== null));
  res.json(loans.map(toLoanWithItemDto));
});
