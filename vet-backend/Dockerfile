# ============================================================
# DOCKERFILE - VetSaaS Backend
# ============================================================

# ---- Build stage ----
FROM node:20-alpine AS base

WORKDIR /app

# Instalar dependencias del sistema
RUN apk add --no-cache openssl

# Copiar manifests
COPY package*.json ./
COPY src/prisma/schema.prisma ./src/prisma/

# Instalar dependencias
RUN npm ci --only=production && npm cache clean --force

# Generar Prisma client
RUN npx prisma generate --schema=./src/prisma/schema.prisma

# ---- Production image ----
FROM node:20-alpine AS production

WORKDIR /app

RUN apk add --no-cache openssl

# Copiar desde base
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/src/prisma ./src/prisma

# Copiar código fuente
COPY src/ ./src/
COPY scripts/ ./scripts/
COPY package*.json ./

# Crear directorio de uploads y logs
RUN mkdir -p uploads logs

# Usuario no-root por seguridad
RUN addgroup -g 1001 -S nodejs && adduser -S nodeuser -u 1001
RUN chown -R nodeuser:nodejs /app
USER nodeuser

EXPOSE 4000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (r) => r.statusCode === 200 ? process.exit(0) : process.exit(1))"

CMD ["node", "src/index.js"]
