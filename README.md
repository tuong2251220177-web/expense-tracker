# 💰 Expense Tracker — Đồ Án DevOps

Ứng dụng quản lý chi tiêu cá nhân, được xây dựng theo chuẩn DevOps với Docker, CI/CD và deploy production.

---

## 👥 Thành viên nhóm

| STT | Họ và Tên |
|-----|-----------|
| 1 | Đậu Cao Thanh |
| 2 | Nguyễn Văn Tường |
| 3 | Nguyễn Minh Trí |
| 4 | Nghiêm Đình Tùng |
| 5 | Nghiêm Công Lợi |

---

## 🏗️ Kiến trúc hệ thống

```
                    ┌─────────────────────────────────────┐
                    │         Docker Compose Network       │
                    │                                      │
  User ──HTTP──▶   │  [Frontend: Nginx:80]                │
                    │       │                              │
                    │       │  proxy /api                  │
                    │       ▼                              │
                    │  [Backend: Node.js:5000]             │
                    │       │                              │
                    │       │  SQL                         │
                    │       ▼                              │
                    │  [Database: PostgreSQL:5432]         │
                    │                                      │
                    └─────────────────────────────────────┘
```

| Thành phần | Công nghệ | Port |
|---|---|---|
| Frontend | React + Vite + Nginx | 80 |
| Backend | Node.js + Express | 5000 |
| Database | PostgreSQL 15 | 5432 |

---

## 🚀 Chạy dự án bằng Docker (cách nhanh nhất)

### Yêu cầu
- Docker Desktop đã cài và đang chạy
- Git

### Các bước

```bash
# 1. Clone repo
git clone https://github.com/<your-org>/expense-tracker.git
cd expense-tracker

# 2. Tạo file .env từ mẫu
cp .env.example .env

# 3. Khởi động toàn bộ hệ thống
docker compose up -d --build

# 4. Kiểm tra tất cả container đang chạy
docker compose ps

# 5. Kiểm tra health check
curl http://localhost:5000/api/health
# Kết quả: {"ok":true}
```

✅ Mở trình duyệt vào `http://localhost` để dùng ứng dụng.

### Xem log container

```bash
# Xem log backend
docker compose logs backend

# Xem log database
docker compose logs db

# Xem log real-time (theo dõi liên tục)
docker compose logs -f backend
```

### Dừng hệ thống

```bash
docker compose down
```

---

## 💻 Chạy local (không dùng Docker)

### Backend

```bash
cd backend
cp .env.example .env      # Điền thông tin DB thật vào .env
npm install
npm run dev               # Chạy với nodemon (tự reload khi đổi code)
```

### Frontend

```bash
cd frontend
cp .env.example .env      # Điền VITE_API_URL
npm install
npm run dev               # Chạy tại http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/health` | Health check — trả về `{"ok":true}` |
| GET | `/api/transactions` | Lấy danh sách chi tiêu |
| POST | `/api/transactions` | Thêm khoản chi tiêu mới |
| DELETE | `/api/transactions/:id` | Xóa khoản chi tiêu |
| GET | `/api/transactions/summary?month=YYYY-MM` | Thống kê theo tháng |

### Ví dụ POST /api/transactions

```json
{
  "title": "Ăn trưa",
  "amount": 45000,
  "category": "food",
  "date": "2025-01-15"
}
```

---

## ⚙️ CI/CD Flow

```
Push code lên GitHub
        │
        ▼
┌─────────────────────────────────────────┐
│         GitHub Actions Pipeline         │
│                                         │
│  Job 1: Backend                         │
│    → npm install                        │
│    → eslint (lint)                      │
│    → jest (test)                        │
│    → docker build                       │
│                                         │
│  Job 2: Frontend                        │
│    → npm install                        │
│    → eslint (lint)                      │
│    → vite build                         │
│    → docker build                       │
│                                         │
│  Job 3: Deploy (chỉ khi push main)      │
│    → SSH vào VPS                        │
│    → git pull                           │
│    → docker compose up --build         │
│    → curl /api/health ✅               │
└─────────────────────────────────────────┘
```

- Pipeline **tự động chạy** khi push lên `main` hoặc `dev`
- Pipeline **fail ngay** nếu lint lỗi, test fail, hoặc build thất bại
- Deploy chỉ xảy ra khi **cả backend lẫn frontend đều pass**

---

## 🌿 Git Branching

```
main          ← Production (chỉ merge từ dev)
└── dev       ← Integration branch
    ├── feature/backend-api
    ├── feature/frontend-ui
    ├── feature/docker-setup
    ├── feature/cicd-pipeline
    └── feature/qa-testing
```

---

## 🔐 Biến môi trường

### Root `.env` (docker-compose)
| Biến | Mô tả |
|------|-------|
| `DB_NAME` | Tên database |
| `DB_USER` | Username PostgreSQL |
| `DB_PASSWORD` | Mật khẩu PostgreSQL |

### Backend `.env`
| Biến | Mô tả |
|------|-------|
| `PORT` | Port backend (mặc định 5000) |
| `DB_HOST` | Host database |
| `DB_PORT` | Port database |
| `DB_NAME` | Tên database |
| `DB_USER` | Username |
| `DB_PASSWORD` | Mật khẩu |
| `FRONTEND_URL` | URL frontend (dùng cho CORS) |

### Frontend `.env`
| Biến | Mô tả |
|------|-------|
| `VITE_API_URL` | URL backend API |

> ⚠️ **Không bao giờ commit file `.env`** — chỉ commit `.env.example`

---

## 🐛 Incident Reports

### Incident #1 — API 500 khi amount là chuỗi rỗng
- **Hiện tượng**: POST /api/transactions trả về 500
- **Layer lỗi**: L3 — Backend
- **Nguyên nhân**: Frontend gửi `amount: ""` thay vì số
- **Cách fix**: Thêm validate `Number(amount) <= 0` trả về 400
- **Phòng tránh**: Validate đầu vào cả frontend lẫn backend

### Incident #2 — CORS error khi frontend gọi API
- **Hiện tượng**: Console lỗi `Access-Control-Allow-Origin`
- **Layer lỗi**: L3 — Backend
- **Nguyên nhân**: Backend thiếu cấu hình CORS cho domain frontend
- **Cách fix**: Thêm `cors({ origin: FRONTEND_URL })` vào Express
- **Phòng tránh**: Luôn cấu hình CORS ngay khi setup backend

### Incident #3 — DB connection fail khi deploy
- **Hiện tượng**: Backend log `ECONNREFUSED 127.0.0.1:5432`
- **Layer lỗi**: L2 — External (Database)
- **Nguyên nhân**: `DB_HOST=localhost` thay vì `DB_HOST=db` (tên service Docker)
- **Cách fix**: Sửa ENV `DB_HOST=db` trong docker-compose
- **Phòng tránh**: Dùng tên service Docker thay vì `localhost` trong container

---

## ✅ Checklist Demo

- [ ] Frontend load được tại `http://localhost`
- [ ] Không lỗi console
- [ ] `GET /api/health` → `{"ok":true}`
- [ ] Thêm được khoản chi tiêu
- [ ] Xem danh sách chi tiêu
- [ ] Xóa được khoản chi tiêu
- [ ] Xem thống kê theo tháng
- [ ] `docker compose up -d` chạy đủ 3 container
- [ ] Xem được log container
- [ ] GitHub Actions pipeline xanh
- [ ] `.env` không bị commit lên git
- [ ] Deploy lại được từ đầu
docker compose up -d --build
