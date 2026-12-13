# CampusPrêt : API (Express 5, Zod, Prisma 7, PostgreSQL)

Prêt de matériel sur le campus. Contrat : toutes les routes sous `/api/v1`.
Règles : objet disponible = aucun prêt en cours ; 2 prêts en cours au plus ;
prêt de 7 jours ; seul l'emprunteur rend ; seul un ADMIN ajoute un objet.

```bash
npm install
cp .env.example .env                    # changez JWT_SECRET
docker compose up -d --wait db          # PostgreSQL seul
npx prisma migrate deploy && npx prisma db seed
npm run dev                             # http://localhost:3000/api/v1
npm run check                           # lint + typecheck + tests (unit + intégration)
docker compose up -d --build --wait     # db + migrate + api
docker compose ps -a                    # migrate : Exited (0)
docker compose down -v
```

Comptes du seed (mot de passe `Campus2026!`) : `admin@campus.example`,
`lea.martin@campus.example`, `yanis.rahmani@campus.example`.

Port 5432 déjà pris : `DB_PORT=55432` dans `.env`, adapter `DATABASE_URL`.
Les tests d'intégration utilisent la base `campuspret_test` (`migrate reset --force`) :
la créer au préalable (`docker compose exec db createdb -U campus campuspret_test`).

L'index unique partiel `Loan_one_active_per_item` est ajouté à la main dans la
migration (`prisma/migrations/*_init/migration.sql`) : si vous régénérez la migration,
conservez-le.
