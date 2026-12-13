// Configuration de la CLI Prisma 7 (l'URL de la base n'est plus dans le schéma).
import { defineConfig } from 'prisma/config';

try {
  process.loadEnvFile(); // charge .env s'il existe (Node >= 21.7)
} catch {
  // pas de fichier .env : on garde les variables d'environnement existantes
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.ts',
  },
  datasource: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://campus:campus-dev@localhost:5432/campuspret',
  },
});
