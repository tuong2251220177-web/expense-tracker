const { Pool } = require('pg')

// Không hardcode — đọc từ ENV
const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
})

// Log khi kết nối thành công
pool.on('connect', () => {
  console.log('[DB] PostgreSQL connected')
})

// Log khi lỗi pool
pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message)
})

module.exports = pool
