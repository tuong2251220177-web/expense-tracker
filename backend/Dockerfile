# Dùng node alpine để image nhỏ gọn
FROM node:18-alpine

WORKDIR /app

# Copy package files trước — tận dụng Docker layer cache
COPY package*.json ./
RUN npm install --omit=dev

# Copy source code
COPY src/ ./src/

EXPOSE 5000

# Chạy server
CMD ["node", "src/index.js"]
