require('dotenv').config()
const express = require('express')
const cors = require('cors')
const transactionsRouter = require('./routes/transactions')

const app = express()
const PORT = process.env.PORT || 5000

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*', // Cấu hình CORS đúng chuẩn
  methods: ['GET', 'POST', 'DELETE'],
}))
app.use(express.json())

// Log mỗi request — giúp debug theo layer
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ─── Routes ─────────────────────────────────────────────────────────────────

// Endpoint bắt buộc theo đề tài
app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

// Transactions CRUD
app.use('/api/transactions', transactionsRouter)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.path} không tồn tại` })
})

// Global error handler — log lỗi rõ ràng
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message)
  res.status(500).json({ message: 'Lỗi server không xác định' })
})

// ─── Start server ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[SERVER] Backend chạy tại http://localhost:${PORT}`)
  console.log(`[SERVER] Health check: http://localhost:${PORT}/api/health`)
})

module.exports = app // export để test
