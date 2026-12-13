// Applique toutes les migrations sur une base de test vidée (multiplateforme).
import { execSync } from 'node:child_process';

export default function setup() {
  const url =
    process.env.DATABASE_URL ??
    'postgresql://campus:campus-dev@localhost:5432/campuspret_test';
  execSync('npx prisma migrate reset --force', {
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'inherit',
  });
}
