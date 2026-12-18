FROM node:22-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

FROM node:22-alpine AS runtime

ENV NODE_ENV=production \
    PORT=4000

WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/dist/frontend ./dist/frontend
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund && chown -R appuser:appgroup /app

USER appuser
EXPOSE 4000

CMD ["node", "dist/frontend/server/server.mjs"]
