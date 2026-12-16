import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingLogin from './pages/LandingLogin'

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('cat_user') || 'null')
  if (!user) return <Navigate to="/" replace />

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h1>Selamat Datang, {user.nama || user.username} 👋</h1>
      <p>Username: {user.username}</p>
      <p>Role: {user.role}</p>
      <p style={{ background: '#dcfce7', padding: 12, borderRadius: 8 }}>✅ Login Berhasil! Kamu sudah masuk Dashboard.</p>
      <button
        onClick={() => { localStorage.removeItem('cat_user'); localStorage.removeItem('user'); window.location.href = '/' }}
        style={{ padding: '10px 16px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer', marginTop: 12 }}
      >
        Logout
      </button>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}