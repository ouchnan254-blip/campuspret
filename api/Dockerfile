# syntax=docker/dockerfile:1
# Image de l'API CampusPrêt : construction multi-étapes, exécution non-root.

# ---- Étape commune ------------------------------------------------------
FROM node:24-alpine AS base
WORKDIR /app

# ---- 1. build : toutes les dépendances + client Prisma généré -----------
FROM base AS build
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npx prisma generate && npm run typecheck

# ---- 2. prod-deps : dépendances de production seulement -----------------
FROM base AS prod-deps
COPY package.json package-lock.json ./
# Un seul RUN : les paquets temporaires et le cache ne restent dans aucune couche.
RUN npm ci --omit=dev --ignore-scripts \
 && npm uninstall --no-save --omit=dev --ignore-scripts prisma typescript \
 && npm cache clean --force

# ---- 3. runtime : image finale minimale ---------------------------------
FROM base AS runtime
ENV NODE_ENV=production PORT=3000
# 1. npm et npx ne servent plus à l'exécution : moins de surface d'attaque.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
# 2. dépendances de production, puis code (avec le client Prisma généré).
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/src ./src
COPY package.json ./
# 3. utilisateur non privilégié (uid 1000) fourni par l'image node.
USER node
# 4. port et contrôle de santé.
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO- http://localhost:3000/api/v1/health || exit 1
CMD ["node", "src/server.ts"]
