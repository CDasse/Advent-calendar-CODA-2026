# --- ÉTAPE 1 : Build (Compilation TypeScript + Dépendances) ---
FROM node:22-slim AS build

WORKDIR /app

# 1. Copie des fichiers de dépendances en premier pour profiter du cache Docker
COPY package.json package-lock.json ./

# 2. Installation complète (incluant TypeScript pour compiler)
RUN npm ci

# 3. Copie de la configuration TypeScript et du code source
COPY tsconfig.json ./
COPY src ./src

# 4. Compilation du code TS vers dist/ et copie de src/public dans dist/
RUN npm run build

# 5. Nettoyage des dépendances de développement (on ne garde qu'Express)
RUN npm prune --omit=dev


# --- ÉTAPE 2 : Runtime (Image finale ultra-légère et sécurisée) ---
FROM gcr.io/distroless/nodejs22-debian12 AS runtime

ENV NODE_ENV=production
WORKDIR /app

# Copie uniquement du strict nécessaire depuis l'étape build
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./

# Exécution sans privilèges root (nonroot est l'utilisateur dédié dans distroless)
USER nonroot

EXPOSE 3000

# L'image distroless lance déjà "node" par défaut, on passe juste le script
CMD ["dist/server.js"]
