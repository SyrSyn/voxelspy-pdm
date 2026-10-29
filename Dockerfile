FROM node:24.21.0-bookworm AS build
COPY --from=oven/bun:1.4.3 /usr/local/bin/bun /usr/local/bin/bun
RUN npm install --global pnpm@10.33.2
WORKDIR /app
ENV NITRO_PRESET=node-server
COPY package.json bun.lock ./
COPY vendor ./vendor
RUN bun install --frozen-lockfile
COPY . .
RUN bun run toolkit:prepare
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build BETTER_AUTH_SECRET=build-only-placeholder-not-used-by-runtime APP_BASE_URL=http://127.0.0.1:3060 bun run build \
 && bun build scripts/migrate.mjs --target=node --outfile=.output/migrate.mjs \
 && bun build scripts/jobs-migrate.ts --target=node --outfile=.output/jobs-migrate.mjs \
 && bun build scripts/jobs-doctor.ts --target=node --outfile=.output/jobs-doctor.mjs \
 && bun build scripts/jobs-worker.ts --target=node --outfile=.output/jobs-worker.mjs \
 && bun build scripts/storage-bootstrap.ts --target=node --outfile=.output/storage-bootstrap.mjs \
 && bun build scripts/step-import-worker.ts --target=node --outfile=.output/step-import-worker.mjs
FROM node:24.21.0-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 MIGRATIONS_FOLDER=/app/drizzle
ENV PDM_TOOLKIT_DIRECTORY=/app/.output/toolkit PDM_STEP_WORKER=/app/.output/step-import-worker.mjs PDM_STEP_WASM=/app/.output/node_modules/occt-import-js/dist/occt-import-js.wasm
COPY --from=build --chown=node:node /app/.output ./.output
COPY --from=build --chown=node:node /app/.toolkit ./.output/toolkit
COPY --from=build --chown=node:node /app/node_modules/occt-import-js ./.output/node_modules/occt-import-js
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --chown=node:node scripts/start.mjs ./scripts/start.mjs
USER node
EXPOSE 3000
CMD ["node", "scripts/start.mjs"]
