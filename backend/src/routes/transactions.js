const express = require('express')
const router = express.Router()
const pool = require('../db')

// ─── GET /api/transactions/summary ──────────────────────────────────────────
// Phải đặt TRƯỚC route /:id để tránh bị match nhầm
router.get('/summary', async (req, res) => {
  const { month } = req.query // VD: "2025-01"

  try {
    let query, params

    if (month) {
      // Lọc theo tháng: YYYY-MM
      query = `
        SELECT
          COUNT(*)::int                        AS count,
          COALESCE(SUM(amount), 0)::float      AS total,
          category,
          COALESCE(SUM(amount), 0)::float      AS cat_total
        FROM transactions
        WHERE TO_CHAR(date, 'YYYY-MM') = $1
        GROUP BY category
      `
      params = [month]
    } else {
      query = `
        SELECT
          COUNT(*)::int                        AS count,
          COALESCE(SUM(amount), 0)::float      AS total,
          category,
          COALESCE(SUM(amount), 0)::float      AS cat_total
        FROM transactions
        GROUP BY category
      `
      params = []
    }

    const result = await pool.query(query, params)

    // Tổng hợp by_category
    const by_category = {}
    let total = 0
    let count = 0

    result.rows.forEach(row => {
      by_category[row.category] = Number(row.cat_total)
      total += Number(row.cat_total)
      count += Number(row.count)
    })

    console.log(`[GET /summary] month=${month || 'all'} total=${total}`)

    res.json({ total, count, by_category })
  } catch (err) {
    console.error('[GET /summary] Error:', err.message)
    res.status(500).json({ message: 'Lỗi server khi lấy thống kê' })
  }
})

// ─── GET /api/transactions ───────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM transactions ORDER BY date DESC, created_at DESC'
    )
    console.log(`[GET /transactions] Trả về ${result.rows.length} bản ghi`)
    res.json(result.rows)
  } catch (err) {
    console.error('[GET /transactions] Error:', err.message)
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách' })
  }
})

// ─── POST /api/transactions ──────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { title, amount, category, date } = req.body

  // Validate
  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'Tên khoản chi không được để trống' })
  }
  if (amount === undefined || amount === null || Number(amount) <= 0) {
    return res.status(400).json({ message: 'Số tiền phải lớn hơn 0' })
  }
  if (!date) {
    return res.status(400).json({ message: 'Ngày không được để trống' })
  }

  const validCategories = ['food', 'transport', 'shopping', 'entertainment', 'health', 'other']
  const cat = validCategories.includes(category) ? category : 'other'

  try {
    const result = await pool.query(
      `INSERT INTO transactions (title, amount, category, date)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title.trim(), Number(amount), cat, date]
    )
    console.log(`[POST /transactions] Đã thêm id=${result.rows[0].id} title="${title}"`)
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error('[POST /transactions] Error:', err.message)
    res.status(500).json({ message: 'Lỗi server khi thêm khoản chi tiêu' })
  }
})

// ─── DELETE /api/transactions/:id ────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  if (isNaN(id)) {
    return res.status(400).json({ message: 'ID không hợp lệ' })
  }

  try {
    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 RETURNING *',
      [id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy khoản chi tiêu' })
    }
    console.log(`[DELETE /transactions/${id}] Đã xóa`)
    res.json({ message: 'Xóa thành công', deleted: result.rows[0] })
  } catch (err) {
    console.error(`[DELETE /transactions/${id}] Error:`, err.message)
    res.status(500).json({ message: 'Lỗi server khi xóa' })
  }
})

module.exports = router
