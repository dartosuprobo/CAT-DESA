import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import LandingLogin from './pages/LandingLogin'

// ===== FUNGSI LOGOUT PALING BANDEL - PAKAI DI SEMUA TOMBOL =====
function doLogout() {
  localStorage.clear()
  sessionStorage.clear()
  // Paksa reload total + kasih angka acak biar browser gak bisa pakai cache lama
  window.location.replace('/?logout=' + Date.now())
}

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('cat_user') || 'null')
  const nav = useNavigate()
  const [nik, setNik] = useState(user?.username || '')
  const [token, setToken] = useState('')

  if (!user) return <Navigate to="/" replace />

  const masukUjian = (e) => {
    e.preventDefault()
    if (!nik || !token) return alert('NIK dan Token harus diisi!')
    if (token.trim() !== 'DESA-G1-2026') return alert('Token salah! Token yang benar: DESA-G1-2026')
    localStorage.setItem('cat_nik', nik)
    localStorage.setItem('cat_token', token)
    nav('/ujian')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      {/* HEADER */}
      <div style={{ background: '#fff', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: '#4f46e5', color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>C</div>
          <b>CAT DESA</b>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 13 }}>👤 {user.nama}</span>
          <button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>Keluar</button>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '20px auto', padding: '0 16px' }}>
        <h2 style={{ margin: 0 }}>Halo, {user.nama} 👋</h2>
        <p style={{ color: '#64748b', marginTop: 4 }}>Semangat, semoga dapat hasil terbaik hari ini.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
          <form onSubmit={masukUjian} style={{ background: '#fff', padding: 20, borderRadius: 14 }}>
            <h3 style={{ margin: 0 }}>Masuk Ujian</h3>
            <p style={{ fontSize: 13, color: '#64748b' }}>Masukan NIK dan Token Gelombang yang diberikan panitia.</p>
            <label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label>
            <input value={nik} onChange={(e) => setNik(e.target.value)} style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, margin: '4px 0 12px', boxSizing: 'border-box' }} placeholder="NIK" />
            <label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN GELOMBANG</label>
            <input value={token} onChange={(e) => setToken(e.target.value)} style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, margin: '4px 0 12px', boxSizing: 'border-box' }} placeholder="DESA-G1-2026" />
            <button style={{ width: '100%', padding: 12, background: '#4f46e5', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Masuk Ujian →</button>
          </form>

          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}>
            <h3 style={{ margin: 0 }}>Tata Tertib</h3>
            <ul style={{ fontSize: 13, color: '#334155', lineHeight: 1.7, paddingLeft: 18 }}>
              <li>Peserta wajib mengikuti ujian secara mandiri.</li>
              <li>Dilarang membuka tab / aplikasi lain selama ujian.</li>
              <li>Soal berjumlah <b>100 Soal</b>, waktu <b>120 Menit</b>.</li>
              <li>Pastikan koneksi internet stabil sebelum memulai.</li>
            </ul>
            <div style={{ background: '#eef2ff', padding: 12, borderRadius: 10, fontSize: 12, marginTop: 12 }}>
              💡 <b>Token Gelombang:</b><br />DESA-G1-2026
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Ujian() {
  const user = JSON.parse(localStorage.getItem('cat_user') || 'null')
  if (!user) return <Navigate to="/" replace />
  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h2>Ujian - {user.nama}</h2>
      <p>NIK: {localStorage.getItem('cat_nik')}</p>
      <p>Token: {localStorage.getItem('cat_token')}</p>
      <p>Halaman soal 100 soal akan kita sambungin ke sini selanjutnya.</p>
      <button onClick={doLogout} style={{ padding: '10px 16px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer' }}>Keluar</button>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ujian" element={<Ujian />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}