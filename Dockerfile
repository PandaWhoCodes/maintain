# Single-command Fly.io build: bundles mobile Home-Screen PWA + Hono Turso API
FROM oven/bun:1 AS builder
WORKDIR /repo

COPY package.json bun.lock ./
COPY packages/core ./packages/core
COPY apps/mobile ./apps/mobile
COPY apps/api ./apps/api
COPY scripts ./scripts

RUN bun install
RUN bun run build:pwa

FROM oven/bun:1-alpine
WORKDIR /app

COPY --from=builder /repo/apps/api/package.json ./package.json
RUN bun install --production

COPY --from=builder /repo/apps/api/src ./src
COPY --from=builder /repo/apps/mobile/dist ./web-dist

ENV PORT=8080
ENV STATIC_WEB_DIR=/app/web-dist
EXPOSE 8080

CMD ["bun", "src/index.ts"]
