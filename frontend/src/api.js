import axios from 'axios'

// Đúng chuẩn DevOps: không hardcode URL, dùng biến môi trường VITE_*
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
})

export default api
