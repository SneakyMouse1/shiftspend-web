# syntax=docker/dockerfile:1

# ==============================================================================
# Stage 1: Sequential, resource-constrained frontend build
# ==============================================================================
FROM node:22-slim AS builder

WORKDIR /app

# Cap concurrency and memory across npm, Node.js, libuv, glibc, and Rust tooling
# (Vite 8 / Rolldown and Tailwind CSS v4 Oxide use Rayon thread pools).
ARG NODE_MAX_OLD_SPACE_SIZE=1024
ENV CI=true \
    NODE_ENV=development \
    NODE_OPTIONS="--max-old-space-size=${NODE_MAX_OLD_SPACE_SIZE}" \
    UV_THREADPOOL_SIZE=1 \
    RAYON_NUM_THREADS=1 \
    TOKIO_WORKER_THREADS=1 \
    MALLOC_ARENA_MAX=2 \
    NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_PROGRESS=false \
    NPM_CONFIG_MAXSOCKETS=1 \
    NPM_CONFIG_FETCH_RETRIES=5

# 1. Install dependencies sequentially from lockfile (cached across source edits)
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --maxsockets=1 \
    && npm cache clean --force

# 2. Copy only files required for Vite build (keeps nginx.conf edits out of build cache)
COPY index.html vite.config.js jsconfig.json ./
COPY public ./public
COPY src ./src

# 3. Bake compile-time API URL from Coolify Build Variable and run production build
ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL} \
    NODE_ENV=production

RUN if [ -z "${VITE_API_URL}" ]; then \
      echo "WARNING: VITE_API_URL build-arg is empty. Set VITE_API_URL as a Build Variable in Coolify."; \
    fi \
    && npm run build

# ==============================================================================
# Stage 2: Minimal static runtime (Nginx Alpine)
# ==============================================================================
FROM nginx:1.27-alpine AS runner

RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
