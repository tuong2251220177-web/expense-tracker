# Stage 1: Build React app
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files trước để tận dụng Docker cache
COPY package*.json ./
RUN npm install

# Copy source code và build
COPY . .
RUN npm run build

# Stage 2: Serve bằng Nginx (image nhỏ gọn hơn nhiều)
FROM nginx:alpine

# Copy file build từ stage 1 vào nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Cấu hình nginx cho React Router (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
