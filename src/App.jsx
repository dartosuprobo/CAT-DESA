import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import LandingLogin from './pages/LandingLogin'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

function doLogout() { localStorage.clear(); sessionStorage.clear(); window.location.replace('/?logout=' + Date.now()) }
function getUser() { try { return JSON.parse(localStorage.getItem('cat_user') || 'null') } catch { return null } }

// Penjaga: kalau bukan role ini, tendang ke halaman yang benar
function RequireRole({ role, children }) {
  const user = getUser()
  if (!user) return <Navigate to="/" replace />
  const r = (user.role || 'peserta').toLowerCase()
  if (r !== role) {
    if (r === 'admin') return <Navigate to="/admin" replace />
    if (r === 'panitia') return <Navigate to="/panitia" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}

// ===== PESERTA =====
function Dashboard() {
  const user = getUser()
  const nav = useNavigate()
  const [nik, setNik] = useState(user?.username || '')
  const [token, setToken] = useState('')
  if (!user) return <Navigate to="/" replace />
  const masukUjian = (e) => {
    e.preventDefault()
    if (!nik || !token) return alert('NIK dan Token harus diisi!')
    if (token.trim() !== 'DESA-G1-2026') return alert('Token salah!')
    localStorage.setItem('cat_nik', nik); localStorage.setItem('cat_token', token); nav('/ujian')
  }
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b>CAT DESA <span style={{ fontSize: 11, background: '#dcfce7', color: '#16a34a', padding: '4px 8px', borderRadius: 20 }}>PESERTA</span></b>
        <div style={{ display: 'flex', gap: 10 }}><span style={{ fontSize: 13 }}>👤 {user.nama}</span><button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700 }}>Keluar</button></div>
      </div>
      <div style={{ maxWidth: 1000, margin: '20px auto', padding: '0 20px' }}>
        <h2>Halo, {user.nama} 👋</h2><p style={{ color: '#64748b' }}>Kamu login sebagai Peserta.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <form onSubmit={masukUjian} style={{ background: '#fff', padding: 22, borderRadius: 16 }}>
            <h3>Masuk Ujian</h3><label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label><input value={nik} onChange={(e) => setNik(e.target.value)} style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, margin: '4px 0 12px', boxSizing: 'border-box' }} />
            <label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN</label><input value={token} onChange={(e) => setToken(e.target.value)} style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, margin: '4px 0 12px', boxSizing: 'border-box' }} placeholder="DESA-G1-2026" />
            <button style={{ width: '100%', padding: 12, background: '#4f46e5', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700 }}>Masuk Ujian →</button>
          </form>
          <div style={{ background: '#fff', padding: 22, borderRadius: 16 }}><h3>Tata Tertib</h3><ul style={{ fontSize: 13, lineHeight: 1.8 }}><li>100 Soal, 120 Menit</li><li>Dilarang buka tab lain</li><li>Kerjakan mandiri</li></ul><div style={{ background: '#eef2ff', padding: 12, borderRadius: 10, fontSize: 12 }}>Token: <b>DESA-G1-2026</b></div></div>
        </div>
      </div>
    </div>
  )
}

// ===== PANITIA =====
function Panitia() {
  const user = getUser()
  const [peserta, setPeserta] = useState([])
  const [soalCount, setSoalCount] = useState(0)
  useEffect(() => {
    supabase.from('users').select('*').eq('role', 'peserta').then(({ data }) => setPeserta(data || []))
    supabase.from('soal').select('*', { count: 'exact', head: true }).then(({ count }) => setSoalCount(count || 0))
  }, [])
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#f59e0b', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}>
        <b>📋 PANITIA - CAT DESA</b><div style={{ display: 'flex', gap: 10 }}><span>👤 {user?.nama}</span><button onClick={doLogout} style={{ background: '#fff', color: '#f59e0b', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700 }}>Keluar</button></div>
      </div>
      <div style={{ maxWidth: 1000, margin: '20px auto', padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}><div style={{ fontSize: 28, fontWeight: 800 }}>{peserta.length}</div><div>Total Peserta</div></div>
          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}><div style={{ fontSize: 28, fontWeight: 800 }}>{soalCount}</div><div>Total Soal</div></div>
          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}><div style={{ fontSize: 14, fontWeight: 800 }}>Token Aktif</div><div style={{ fontSize: 18 }}>DESA-G1-2026</div></div>
        </div>
        <div style={{ background: '#fff', padding: 20, borderRadius: 14, marginTop: 16 }}>
          <h3>Daftar Peserta</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}><th style={{ padding: 8 }}>Nama</th><th>Username / NIK</th><th>Role</th></tr></thead>
            <tbody>{peserta.map((p) => <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 8 }}>{p.nama}</td><td>{p.username}</td><td>{p.role}</td></tr>)}{peserta.length === 0 && <tr><td colSpan="3" style={{ padding: 12 }}>Belum ada peserta</td></tr>}</tbody></table>
        </div>
      </div>
    </div>
  )
}

// ===== ADMIN =====
function Admin() {
  const user = getUser()
  const [allUser, setAllUser] = useState([])
  const [soalCount, setSoalCount] = useState(0)
  useEffect(() => {
    supabase.from('users').select('*').order('id').then(({ data }) => setAllUser(data || []))
    supabase.from('soal').select('*', { count: 'exact', head: true }).then(({ count }) => setSoalCount(count || 0))
  }, [])
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#111827', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}>
        <b>⚙️ ADMIN - CAT DESA</b><div style={{ display: 'flex', gap: 10 }}><span>👤 {user?.nama}</span><button onClick={doLogout} style={{ background: '#fff', color: '#111827', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700 }}>Keluar</button></div>
      </div>
      <div style={{ maxWidth: 1000, margin: '20px auto', padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}><div style={{ fontSize: 28, fontWeight: 800 }}>{allUser.length}</div><div>Total User</div></div>
          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}><div style={{ fontSize: 28, fontWeight: 800 }}>{allUser.filter((x) => x.role === 'peserta').length}</div><div>Peserta</div></div>
          <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}><div style={{ fontSize: 28, fontWeight: 800 }}>{soalCount}</div><div>Total Soal</div></div>
        </div>
        <div style={{ background: '#fff', padding: 20, borderRadius: 14, marginTop: 16 }}>
          <h3>Semua User</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}><th style={{ padding: 8 }}>Nama</th><th>Username</th><th>Role</th></tr></thead>
            <tbody>{allUser.map((p) => <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 8 }}>{p.nama}</td><td>{p.username}</td><td><span style={{ background: p.role === 'admin' ? '#111827' : p.role === 'panitia' ? '#fef3c7' : '#dcfce7', color: p.role === 'admin' ? '#fff' : '#333', padding: '4px 10px', borderRadius: 20 }}>{p.role}</span></td></tr>)}</tbody></table>
          <p style={{ fontSize: 12, color: '#64748b', marginTop: 12 }}>Untuk ganti role, buka Supabase &gt; Table Editor &gt; users &gt; edit kolom role jadi admin / panitia / peserta.</p>
        </div>
      </div>
    </div>
  )
}

// ===== UJIAN - PESERTA ONLY =====
function Ujian() {
  const nav = useNavigate()
  const user = getUser()
  const [soal, setSoal] = useState([])
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)
  const [jawaban, setJawaban] = useState({})
  const [sisaDetik, setSisaDetik] = useState(120 * 60)
  const [selesai, setSelesai] = useState(false)
  const [nilai, setNilai] = useState(0)
  useEffect(() => { if (!user) { nav('/'); return } supabase.from('soal').select('*').order('id').limit(100).then(({ data }) => { setSoal(data || []); setLoading(false) }) }, [])
  useEffect(() => { if (loading || selesai) return; if (sisaDetik <= 0) { handleSelesai(); return } const t = setTimeout(() => setSisaDetik(sisaDetik - 1), 1000); return () => clearTimeout(t) }, [sisaDetik, loading, selesai])
  const handleSelesai = () => { let benar = 0; soal.forEach((s) => { const kunci = s.kunci_jawaban || s.kunci || s.jawaban_benar; if (jawaban[s.id] === kunci) benar++ }); setNilai(Math.round((benar / soal.length) * 100)); setSelesai(true) }
  if (!user) return null
  if (loading) return <div style={{ padding: 40 }}>Memuat soal...</div>
  if (selesai) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai: {nilai}</h1><button onClick={doLogout} style={{ padding: '12px 20px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 10 }}>Keluar</button></div>
  const s = soal[current]; const menit = Math.floor(sisaDetik / 60); const detik = sisaDetik % 60
  const opsi = [{ key: 'A', text: s.pilihan_a }, { key: 'B', text: s.pilihan_b }, { key: 'C', text: s.pilihan_c }, { key: 'D', text: s.pilihan_d }, { key: 'E', text: s.pilihan_e }].filter(o => o.text)
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}><b>Ujian - {user.nama}</b><div><span style={{ background: '#fee2e2', padding: '8px 12px', borderRadius: 20, fontWeight: 800 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span> <button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 8 }}>Keluar</button></div></div>
      <div style={{ maxWidth: 900, margin: '20px auto', padding: '0 20px' }}>
        <div style={{ background: '#fff', padding: 24, borderRadius: 16 }}>
          <p>Soal {current + 1} dari {soal.length} • Dijawab {Object.keys(jawaban).length}</p>
          <h3 style={{ lineHeight: 1.6 }}>{s.pertanyaan || s.soal}</h3>
          {opsi.map((o) => <label key={o.key} style={{ display: 'block', border: jawaban[s.id] === o.key ? '2px solid #4f46e5' : '1px solid #ddd', padding: 12, borderRadius: 10, marginTop: 10, cursor: 'pointer' }}><input type="radio" checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}</label>)}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}><button disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Sebelumnya</button>{current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={{ background: '#4f46e5', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 8 }}>Berikutnya →</button> : <button onClick={handleSelesai} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 8 }}>Selesai ✓</button>}</div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingLogin />} />
        <Route path="/dashboard" element={<RequireRole role="peserta"><Dashboard /></RequireRole>} />
        <Route path="/ujian" element={<RequireRole role="peserta"><Ujian /></RequireRole>} />
        <Route path="/panitia" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="/admin" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}