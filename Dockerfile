# syntax=docker/dockerfile:1
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/build ./build
# Migrations, the first-deploy seed and the open-data import run from source through tsx, so their inputs ship too.
COPY tsconfig.json ./
COPY drizzle ./drizzle
COPY scripts ./scripts
COPY seed ./seed
COPY opendata ./opendata
COPY app ./app
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["sh", "-c", "node_modules/.bin/tsx scripts/migrate.ts && node_modules/.bin/tsx scripts/rebuild-links.ts && exec node_modules/.bin/react-router-serve ./build/server/index.js"]
