FROM oven/bun:1.4.3 AS build
WORKDIR /app
ENV NITRO_PRESET=node-server
COPY package.json bun.lock ./
COPY vendor ./vendor
RUN bun install --frozen-lockfile
COPY . .
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build BETTER_AUTH_SECRET=build-only-placeholder-not-used-by-runtime APP_BASE_URL=http://127.0.0.1:3060 bun run build \
 && bun build scripts/migrate.mjs --target=node --outfile=.output/migrate.mjs \
 && bun build scripts/jobs-migrate.ts --target=node --outfile=.output/jobs-migrate.mjs \
 && bun build scripts/jobs-doctor.ts --target=node --outfile=.output/jobs-doctor.mjs \
 && bun build scripts/jobs-worker.ts --target=node --outfile=.output/jobs-worker.mjs \
 && bun build scripts/storage-bootstrap.ts --target=node --outfile=.output/storage-bootstrap.mjs
FROM node:24.21.0-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 MIGRATIONS_FOLDER=/app/drizzle
COPY --from=build --chown=node:node /app/.output ./.output
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --chown=node:node scripts/start.mjs ./scripts/start.mjs
USER node
EXPOSE 3000
CMD ["node", "scripts/start.mjs"]
