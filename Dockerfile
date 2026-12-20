# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
RUN npm install --global pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma
RUN pnpm install --frozen-lockfile

FROM dependencies AS builder
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_GA_ID=""
ARG SITE_INDEXING_ENABLED=false
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID SITE_INDEXING_ENABLED=$SITE_INDEXING_ENABLED
ENV NODE_OPTIONS=--max-old-space-size=2048
COPY . .
RUN test -n "$NEXT_PUBLIC_SITE_URL" && pnpm build

# One-off, separate image: development tooling stays out of the web runtime.
FROM dependencies AS migration
ENV NODE_ENV=production
USER node
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && pnpm exec prisma db execute --file prisma/app-permissions.sql --schema prisma/schema.prisma"]

FROM base AS runner
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --chown=node:node deploy/healthcheck.mjs ./healthcheck.mjs
COPY --chown=node:node deploy/start-production.cjs ./start-production.cjs
RUN mkdir -p /app/.next/cache && chown -R node:node /app/.next/cache
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=8s --start-period=30s --retries=3 CMD ["node", "healthcheck.mjs"]
CMD ["node", "start-production.cjs"]
