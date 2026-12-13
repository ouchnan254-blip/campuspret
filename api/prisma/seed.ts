// Données de démarrage : 1 administrateur, 2 étudiants, 6 objets.
// Lancement : npx prisma db seed (mot de passe de tous les comptes : Campus2026!)
import '../src/env.ts';
import argon2 from 'argon2';
import { prisma } from '../src/db.ts';
import type { Category, Role } from '../src/generated/prisma/client.ts';

const users: { email: string; name: string; role: Role }[] = [
  { email: 'admin@campus.example', name: 'Admin CampusPrêt', role: 'ADMIN' },
  { email: 'lea.martin@campus.example', name: 'Léa Martin', role: 'STUDENT' },
  { email: 'yanis.rahmani@campus.example', name: 'Yanis Rahmani', role: 'STUDENT' },
];

const items: [string, Category][] = [
  ['Ordinateur portable Dell Latitude', 'LAPTOP'],
  ['MacBook Air 13 pouces', 'LAPTOP'],
  ['Appareil photo Canon EOS 250D', 'CAMERA'],
  ['Caméra Sony Handycam', 'CAMERA'],
  ['Microphone Rode NT-USB', 'AUDIO'],
  ['Enceinte Bluetooth JBL Charge', 'AUDIO'],
];

async function main() {
  // Rejouable sans perte : on ne repeuple que si la base est vide
  // (ou si SEED_FORCE=true).
  if ((await prisma.user.count()) > 0 && process.env.SEED_FORCE !== 'true') {
    console.log('Base déjà peuplée : seed ignoré.');
    return;
  }
  await prisma.loan.deleteMany(); // tables dépendantes d'abord
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await argon2.hash('Campus2026!'); // calculé une seule fois
  for (const u of users) await prisma.user.create({ data: { ...u, passwordHash } });
  for (const [name, category] of items) {
    await prisma.item.create({ data: { name, category } });
  }
  console.log(`Seed : ${users.length} utilisateurs, ${items.length} objets.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
