import { useEffect, useState } from 'react'
import api from '../api.js'
import './Dashboard.css'

const CATEGORY_LABEL = {
  food: '🍜 Ăn uống',
  transport: '🚗 Di chuyển',
  shopping: '🛍️ Mua sắm',
  entertainment: '🎮 Giải trí',
  health: '💊 Sức khỏe',
  other: '📦 Khác',
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Lấy danh sách chi tiêu từ API
  const fetchTransactions = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await api.get('/api/transactions')
      setTransactions(res.data)
    } catch (err) {
      console.error('Lỗi khi tải danh sách:', err)
      setError('Không thể kết nối tới server. Vui lòng kiểm tra backend.')
    } finally {
      setLoading(false)
    }
  }

  // Xóa khoản chi tiêu
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa khoản chi tiêu này?')) return
    try {
      await api.delete(`/api/transactions/${id}`)
      setTransactions(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      console.error('Lỗi khi xóa:', err)
      alert('Xóa thất bại, vui lòng thử lại.')
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const total = transactions.reduce((sum, t) => sum + Number(t.amount), 0)

  return (
    <div>
      <h1 className="page-title">🏠 Danh sách chi tiêu</h1>

      {/* Tổng quan */}
      <div className="summary-bar card">
        <div className="summary-item">
          <span className="summary-label">Tổng giao dịch</span>
          <span className="summary-value">{transactions.length}</span>
        </div>
        <div className="divider" />
        <div className="summary-item">
          <span className="summary-label">Tổng chi tiêu</span>
          <span className="summary-value highlight">
            {total.toLocaleString('vi-VN')}₫
          </span>
        </div>
      </div>

      {/* Thông báo lỗi */}
      {error && <div className="error-box">{error}</div>}

      {/* Danh sách */}
      <div className="card">
        {loading ? (
          <div className="status-box">⏳ Đang tải dữ liệu...</div>
        ) : transactions.length === 0 ? (
          <div className="status-box">
            📭 Chưa có khoản chi tiêu nào.
            <br />
            <small>Hãy thêm khoản chi tiêu đầu tiên của bạn!</small>
          </div>
        ) : (
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Tên khoản chi</th>
                <th>Danh mục</th>
                <th>Ngày</th>
                <th>Số tiền</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id}>
                  <td className="title-cell">{t.title}</td>
                  <td>
                    <span className="badge">
                      {CATEGORY_LABEL[t.category] || t.category}
                    </span>
                  </td>
                  <td className="date-cell">
                    {new Date(t.date).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="amount-cell">
                    {Number(t.amount).toLocaleString('vi-VN')}₫
                  </td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(t.id)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
