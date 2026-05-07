import { Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import AddTransaction from './pages/AddTransaction.jsx'
import Summary from './pages/Summary.jsx'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">💰 Expense Tracker</div>
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
            🏠 Trang chủ
          </NavLink>
          <NavLink to="/add" className={({ isActive }) => isActive ? 'active' : ''}>
            ➕ Thêm chi tiêu
          </NavLink>
          <NavLink to="/summary" className={({ isActive }) => isActive ? 'active' : ''}>
            📊 Thống kê
          </NavLink>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/add" element={<AddTransaction />} />
          <Route path="/summary" element={<Summary />} />
        </Routes>
      </main>
    </div>
  )
}
