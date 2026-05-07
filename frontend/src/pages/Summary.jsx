import { useEffect, useState } from 'react'
import api from '../api.js'
import './Summary.css'

const CATEGORY_LABEL = {
  food: '🍜 Ăn uống',
  transport: '🚗 Di chuyển',
  shopping: '🛍️ Mua sắm',
  entertainment: '🎮 Giải trí',
  health: '💊 Sức khỏe',
  other: '📦 Khác',
}

const CATEGORY_COLOR = {
  food: '#f97316',
  transport: '#3b82f6',
  shopping: '#a855f7',
  entertainment: '#ec4899',
  health: '#22c55e',
  other: '#94a3b8',
}

export default function Summary() {
  // Lọc theo tháng hiện tại làm mặc định
  const now = new Date()
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const [month, setMonth] = useState(defaultMonth)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchSummary = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await api.get(`/api/transactions/summary?month=${month}`)
      setSummary(res.data)
    } catch (err) {
      console.error('Lỗi khi tải thống kê:', err)
      setError('Không thể tải dữ liệu thống kê.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSummary()
  }, [month])

  const byCategory = summary?.by_category || {}
  const total = summary?.total || 0
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1])

  return (
    <div>
      <h1 className="page-title">📊 Thống kê chi tiêu</h1>

      {/* Chọn tháng */}
      <div className="card filter-card">
        <label htmlFor="month">📅 Chọn tháng:</label>
        <input
          id="month"
          type="month"
          value={month}
          onChange={e => setMonth(e.target.value)}
        />
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading ? (
        <div className="status-box">⏳ Đang tải thống kê...</div>
      ) : (
        <>
          {/* Tổng chi tiêu */}
          <div className="card total-card">
            <div className="total-label">Tổng chi tiêu tháng {month}</div>
            <div className="total-amount">
              {total.toLocaleString('vi-VN')}₫
            </div>
            <div className="total-count">
              {summary?.count || 0} giao dịch
            </div>
          </div>

          {/* Chi tiết theo danh mục */}
          <div className="card">
            <h2 className="section-title">Chi tiết theo danh mục</h2>

            {entries.length === 0 ? (
              <div className="status-box">Không có dữ liệu trong tháng này.</div>
            ) : (
              <div className="category-list">
                {entries.map(([cat, amount]) => {
                  const percent = total > 0 ? Math.round((amount / total) * 100) : 0
                  const color = CATEGORY_COLOR[cat] || '#94a3b8'
                  return (
                    <div key={cat} className="category-item">
                      <div className="category-header">
                        <span className="category-name">
                          {CATEGORY_LABEL[cat] || cat}
                        </span>
                        <span className="category-amount">
                          {Number(amount).toLocaleString('vi-VN')}₫
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${percent}%`, background: color }}
                        />
                      </div>
                      <div className="category-percent">{percent}%</div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
