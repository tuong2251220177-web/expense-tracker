import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api.js'
import './AddTransaction.css'

const CATEGORIES = [
  { value: 'food', label: '🍜 Ăn uống' },
  { value: 'transport', label: '🚗 Di chuyển' },
  { value: 'shopping', label: '🛍️ Mua sắm' },
  { value: 'entertainment', label: '🎮 Giải trí' },
  { value: 'health', label: '💊 Sức khỏe' },
  { value: 'other', label: '📦 Khác' },
]

export default function AddTransaction() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: 'food',
    date: new Date().toISOString().split('T')[0], // mặc định hôm nay
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate phía client
    if (!form.title.trim()) return setError('Vui lòng nhập tên khoản chi.')
    if (!form.amount || Number(form.amount) <= 0) return setError('Số tiền phải lớn hơn 0.')
    if (!form.date) return setError('Vui lòng chọn ngày.')

    try {
      setLoading(true)
      await api.post('/api/transactions', {
        title: form.title.trim(),
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
      })
      setSuccess('✅ Thêm khoản chi tiêu thành công!')
      setForm({
        title: '',
        amount: '',
        category: 'food',
        date: new Date().toISOString().split('T')[0],
      })
      // Chuyển về trang chủ sau 1.5s
      setTimeout(() => navigate('/'), 1500)
    } catch (err) {
      console.error('Lỗi khi thêm:', err)
      setError(err.response?.data?.message || 'Thêm thất bại. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">➕ Thêm khoản chi tiêu</h1>

      <div className="card form-card">
        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}

        <form onSubmit={handleSubmit} className="form">
          {/* Tên khoản chi */}
          <div className="form-group">
            <label htmlFor="title">Tên khoản chi *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="VD: Ăn trưa, Tiền xăng..."
              value={form.title}
              onChange={handleChange}
              maxLength={255}
            />
          </div>

          {/* Số tiền */}
          <div className="form-group">
            <label htmlFor="amount">Số tiền (VNĐ) *</label>
            <input
              id="amount"
              name="amount"
              type="number"
              placeholder="VD: 50000"
              value={form.amount}
              onChange={handleChange}
              min="1"
            />
          </div>

          {/* Danh mục */}
          <div className="form-group">
            <label htmlFor="category">Danh mục *</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Ngày */}
          <div className="form-group">
            <label htmlFor="date">Ngày chi tiêu *</label>
            <input
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
            />
          </div>

          {/* Nút submit */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/')}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              {loading ? '⏳ Đang lưu...' : '💾 Lưu khoản chi tiêu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
