// Routes /api/v1/items : catalogue public, ajout réservé aux ADMIN, emprunt.
import { Router } from 'express';
import { Prisma } from '../generated/prisma/client.ts';
import { prisma } from '../db.ts';
import { AppError, notFound } from '../lib/errors.ts';
import { toItemDto, toLoanDto } from '../lib/dto.ts';
import { canBorrow, computeDueAt } from '../lib/rules.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';
import {
  idParamSchema,
  itemInputSchema,
  listQuerySchema,
} from '../schemas.ts';

export const itemsRouter = Router();

// Prêts en cours seulement : sert à calculer « available ».
const withActiveLoans = {
  loans: { where: { returnedAt: null }, select: { id: true } },
} as const;

itemsRouter.get('/', async (req, res) => {
  const { category, q, page, limit } = listQuerySchema.parse(req.query);
  const where: Prisma.ItemWhereInput = {};
  if (category) where.category = category;
  if (q) where.name = { contains: q, mode: 'insensitive' };
  const [total, items] = await prisma.$transaction([
    prisma.item.count({ where }),
    prisma.item.findMany({
      where,
      include: withActiveLoans,
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  res.json({ data: items.map(toItemDto), total, page, limit });
});

itemsRouter.get('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const item = await prisma.item.findUnique({ where: { id }, include: withActiveLoans });
  if (!item) throw notFound('Objet');
  res.json(toItemDto(item));
});

itemsRouter.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const data = itemInputSchema.parse(req.body);
  const item = await prisma.item.create({ data, include: withActiveLoans });
  res.status(201).location(`/api/v1/items/${item.id}`).json(toItemDto(item));
});

// Emprunt : tout se passe dans UNE transaction (voir question 2 du compte rendu).
itemsRouter.post('/:id/loans', requireAuth, async (req, res) => {
  const { id: itemId } = idParamSchema.parse(req.params);
  const userId = req.user!.id;
  try {
    const loan = await prisma.$transaction(async (tx) => {
      // Verrou sur la ligne de l'étudiant : ses emprunts simultanés
      // s'exécutent l'un après l'autre, donc le décompte reste juste.
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

      const item = await tx.item.findUnique({ where: { id: itemId } });
      if (!item) throw notFound('Objet');

      const taken = await tx.loan.count({ where: { itemId, returnedAt: null } });
      if (taken > 0) {
        throw new AppError(409, 'ITEM_UNAVAILABLE', "Cet objet n'est pas disponible");
      }
      const active = await tx.loan.count({ where: { userId, returnedAt: null } });
      if (!canBorrow(active)) {
        throw new AppError(409, 'LOAN_LIMIT', 'Vous avez déjà 2 prêts en cours');
      }
      return tx.loan.create({ data: { userId, itemId, dueAt: computeDueAt() } });
    });
    res.status(201).location(`/api/v1/loans/${loan.id}`).json(toLoanDto(loan));
  } catch (e) {
    // Filet de sécurité : l'index unique partiel a refusé un second prêt en cours
    // sur le même objet (deux étudiants simultanés).
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new AppError(409, 'ITEM_UNAVAILABLE', "Cet objet n'est pas disponible");
    }
    throw e;
  }
});
