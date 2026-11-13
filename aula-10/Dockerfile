# syntax=docker/dockerfile:1
#
# Build (a partir da raiz do repositório). O CONTEXTO é aula-10/technova-api/:
#   docker build -f aula-10/Dockerfile -t technova-api:local aula-10/technova-api

# ── Stage 1: dependências de produção ─────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ── Stage 2: runtime enxuto ───────────────────────────────
FROM node:20-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production

# Tag/versão da imagem, exposta no /health para rastreabilidade
ARG APP_VERSION=dev
ENV APP_VERSION=${APP_VERSION}

COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js ./

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

# Usuário não-root (já existe na imagem node:alpine)
USER node

CMD ["node", "server.js"]
