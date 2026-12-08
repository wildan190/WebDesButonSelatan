# syntax=docker/dockerfile:1

# ---------- Tahap build ----------
FROM node:24-slim AS build

ENV NUXT_TELEMETRY_DISABLED=1

RUN npm install -g pnpm@12.23.0

WORKDIR /app

# Salin manifest lebih dulu agar layer instalasi ter-cache selama lockfile tidak berubah.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# ---------- Tahap runtime ----------
FROM node:24-slim AS runtime

ENV NODE_ENV=production \
    NITRO_PORT=3000 \
    HOST=0.0.0.0 \
    NUXT_TELEMETRY_DISABLED=1

WORKDIR /app

# Keluaran Nitro (.output) sudah self-contained, tidak perlu node_modules.
COPY --from=build /app/.output ./.output

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
