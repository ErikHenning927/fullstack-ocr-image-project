# Stage 1: Build
FROM node:20-slim AS builder

WORKDIR /app

# Copy package files (context is ./frontend)
COPY package*.json ./

RUN npm ci
#
# ARG for Vite API URL
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Copy source code 
COPY . .

# Build the project
RUN npm run build

# Stage 2: Production (Nginx Alpine)
FROM nginx:stable-alpine AS production

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build artifacts
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
