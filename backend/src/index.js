require('dotenv').config()
const express = require('express')
const cors = require('cors')
const pool = require('./db')
const transactionsRouter = require('./routes/transactions')

const app = express()
const PORT = process.env.PORT || 5000

// ─── Tự động tạo bảng khi server khởi động ──────────────────────────────────
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id         SERIAL PRIMARY KEY,
        title      VARCHAR(255)   NOT NULL,
        amount     DECIMAL(10,2)  NOT NULL CHECK (amount > 0),
        category   VARCHAR(100)   NOT NULL DEFAULT 'other',
        date       DATE           NOT NULL,
        created_at TIMESTAMP      DEFAULT NOW()
      );
    `)

    // Thêm dữ liệu mẫu nếu bảng trống
    const { rows } = await pool.query('SELECT COUNT(*) FROM transactions')
    if (Number(rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO transactions (title, amount, category, date) VALUES
          ('Ăn trưa văn phòng',    45000,  'food',          '2025-01-10'),
          ('Tiền xăng xe',         80000,  'transport',     '2025-01-11'),
          ('Mua sách lập trình',  150000,  'shopping',      '2025-01-12'),
          ('Cà phê buổi sáng',     35000,  'food',          '2025-01-13'),
          ('Vé xem phim',          90000,  'entertainment', '2025-01-14'),
          ('Thuốc cảm cúm',        60000,  'health',        '2025-01-15'),
          ('Ăn tối gia đình',     250000,  'food',          '2025-01-16'),
          ('Grab đi làm',          45000,  'transport',     '2025-01-17');
      `)
      console.log('[DB] Đã tạo dữ liệu mẫu')
    }

    console.log('[DB] Khởi tạo bảng thành công')
  } catch (err) {
    console.error('[DB] Lỗi khởi tạo:', err.message)
  }
}

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'DELETE'],
}))
app.use(express.json())

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ─── Routes ─────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.use('/api/transactions', transactionsRouter)

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.path} không tồn tại` })
})

app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message)
  res.status(500).json({ message: 'Lỗi server không xác định' })
})

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`[SERVER] Backend chạy tại http://localhost:${PORT}`)
  console.log(`[SERVER] Health check: http://localhost:${PORT}/api/health`)
  await initDB()
})

module.exports = app