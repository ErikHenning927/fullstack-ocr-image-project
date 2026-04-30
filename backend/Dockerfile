# Stage 1: Build
FROM node:20-slim AS builder

WORKDIR /app

# Copy package files (context is ./backend)
COPY package*.json ./

RUN npm ci
#
# Copy source code 
COPY . .

# Build the project
RUN npm run build

# Stage 2: Production
FROM node:20-slim AS production

WORKDIR /app

ENV NODE_ENV=production

# Copy only the necessary files from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

CMD ["node", "dist/main.js"]
