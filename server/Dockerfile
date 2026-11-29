# Multi-stage Dockerfile for VoiceFlow Express + Node.js Backend
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy TypeScript source and build production JavaScript
COPY . .
RUN npm run build

# Production Runner stage
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=5000

# Install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy compiled code from builder stage
COPY --from=builder /app/dist ./dist

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:5000/api/health || exit 1

CMD ["node", "dist/index.js"]
