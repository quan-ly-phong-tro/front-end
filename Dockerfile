# ==============================================================================
# Stage 1: Build React + TypeScript + Vite bundle
# ==============================================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Cài đặt dependencies tận dụng Docker layer cache
COPY package.json package-lock.json* pnpm-lock.yaml* ./
RUN if [ -f pnpm-lock.yaml ]; then \
      corepack enable && pnpm install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then \
      npm ci; \
    else \
      npm install; \
    fi

# Copy toàn bộ source code và build production
COPY . .

ARG VITE_API_BASE_URL=/api
ARG VITE_APP_NAME=TrọViệt
ARG VITE_ENABLE_MOCK_FALLBACK=false

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_APP_NAME=${VITE_APP_NAME}
ENV VITE_ENABLE_MOCK_FALLBACK=${VITE_ENABLE_MOCK_FALLBACK}

RUN npm run build

# ==============================================================================
# Stage 2: Serve static assets with Nginx + reverse proxy /api -> api-gateway
# ==============================================================================
FROM nginx:1.27-alpine AS runner

# Xóa config mặc định và nạp nginx.conf chuẩn của TroViet
RUN rm -rf /etc/nginx/conf.d/default.conf /usr/share/nginx/html/*

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
