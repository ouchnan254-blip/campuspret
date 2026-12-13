import { defineConfig } from 'vitest/config';

const testDb =
  process.env.DATABASE_URL ??
  'postgresql://campus:campus-dev@localhost:5432/campuspret_test';

export default defineConfig({
  test: {
    projects: [
      {
        // Tests unitaires : fonctions pures et middlewares, sans base de données.
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          env: { JWT_SECRET: 'secret-de-test' },
        },
      },
      {
        // Tests d'intégration : application Express complète + PostgreSQL.
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          env: { DATABASE_URL: testDb, JWT_SECRET: 'secret-de-test' },
          globalSetup: './tests/integration/global-setup.ts',
          fileParallelism: false,
        },
      },
    ],
  },
});
