// Conversion des enregistrements Prisma vers le contrat d'API.
import type { Item, Loan, User } from '../generated/prisma/client.ts';

export function toUserDto(u: User) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
  }; // passwordHash n'est jamais renvoyé
}

// `loans` ne contient que les prêts en cours (returnedAt nul) de l'objet.
type ItemWithActive = Item & { loans: { id: number }[] };

export function toItemDto(i: ItemWithActive) {
  return {
    id: i.id,
    name: i.name,
    category: i.category,
    available: i.loans.length === 0, // disponible = aucun prêt en cours
  };
}

export function toLoanDto(l: Loan) {
  return {
    id: l.id,
    userId: l.userId,
    itemId: l.itemId,
    borrowedAt: l.createdAt.toISOString(),
    dueAt: l.dueAt.toISOString(),
    returnedAt: l.returnedAt ? l.returnedAt.toISOString() : null,
  };
}

export function toLoanWithItemDto(l: Loan & { item: Item }) {
  return {
    ...toLoanDto(l),
    item: { id: l.item.id, name: l.item.name, category: l.item.category },
  };
}
