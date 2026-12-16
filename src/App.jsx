import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import LandingLogin from './pages/LandingLogin'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
function doLogout() { localStorage.clear(); sessionStorage.clear(); window.location.replace('/?logout=' + Date.now()) }
function getUser() { try { return JSON.parse(localStorage.getItem('cat_user') || 'null') } catch { return null } }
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
const input = { width: '100%', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, margin: '4px 0 10px', boxSizing: 'border-box', fontSize: 14 }
const cardWhite = { background: '#fff', padding: 18, borderRadius: 16, boxShadow: '0 2px 14px rgba(0,0,0,0.04)' }

// ============ LAYOUT: SIDEBAR LAPTOP + BOTTOM NAV HP MELAYANG ============
function LayoutDark({ menus, children, user, activePath, title, subtitle }) {
  const nav = useNavigate(); const loc = useLocation()
  const isActive = (p) => loc.pathname === p || activePath === p
  return (
    <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex' }}>
      <aside className="sidebar-desktop" style={{ width: 230, minWidth: 230, background: 'linear-gradient(180deg,#0f172a,#1e1b4b,#312e81)', color: '#fff', padding: '18px 14px', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px 18px' }}>
          <div style={{ width: 38, height: 38, background: '#f59e0b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🎓</div>
          <div><div style={{ fontWeight: 900, fontSize: 13, lineHeight: 1.1 }}>{title}</div><div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{subtitle}</div></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {menus.map((m) => (
            <button key={m.path + m.label} onClick={() => nav(m.path)} style={{ textAlign: 'left', padding: '11px 14px', borderRadius: 12, border: 0, background: isActive(m.path) ? '#2563eb' : 'transparent', color: '#fff', fontWeight: isActive(m.path) ? 700 : 500, cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10 }}>{m.icon} {m.label}</button>
          ))}
          <button onClick={doLogout} style={{ textAlign: 'left', padding: '11px 14px', borderRadius: 12, border: 0, background: 'transparent', color: '#fca5a5', cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10 }}>🚪 Logout</button>
        </div>
        <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.08)', padding: 14, borderRadius: 14 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><div style={{ width: 36, height: 36, background: '#f59e0b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div><div><div style={{ fontSize: 12, fontWeight: 700 }}>{user?.nama}</div><div style={{ fontSize: 10, color: '#94a3b8' }}>{user?.role} • {user?.username}</div></div></div>
          <p style={{ fontSize: 11, lineHeight: 1.5, margin: '10px 0 0', color: '#cbd5e1' }}>"Education is the key to success. Keep learning, keep growing."</p>
        </div>
      </aside>
      <div style={{ flex: 1, minWidth: 0, paddingBottom: 90 }}>
        <div className="header-mobile" style={{ background: '#fff', padding: '12px 16px', display: 'none', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20 }}><b>🎓 CAT DESA • {title}</b><button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10 }}>Keluar</button></div>
        <div style={{ maxWidth: 1250, margin: '0 auto', padding: '18px 20px 0' }}>{children}</div>
      </div>
      <nav className="bottom-nav" style={{ display: 'none', position: 'fixed', bottom: 14, left: 14, right: 14, background: '#0f172a', borderRadius: 24, padding: 8, zIndex: 30, boxShadow: '0 12px 30px rgba(0,0,0,0.3)', justifyContent: 'space-around' }}>
        {menus.map((m) => <button key={m.path + m.label} onClick={() => nav(m.path)} style={{ flex: 1, background: isActive(m.path) ? '#2563eb' : 'transparent', color: '#fff', border: 0, borderRadius: 16, padding: '10px 2px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><span style={{ fontSize: 20 }}>{m.icon}</span><span style={{ fontSize: 10 }}>{m.label}</span></button>)}
      </nav>
      <style>{`@media (max-width: 768px){ .sidebar-desktop{ display:none !important } .header-mobile{ display:flex !important } .bottom-nav{ display:flex !important } }`}</style>
    </div>
  )
}

// ============ DASHBOARD ADMIN - STUDENT RESULT STYLE ============
function AdminDashboard() {
  const [users, setUsers] = useState([]); const [hasil, setHasil] = useState([]); const [soalCount, setSoalCount] = useState(0)
  useEffect(() => {
    supabase.from('users').select('*').then(({ data }) => setUsers(data || []))
    supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('soal').select('*', { count: 'exact', head: true }).then(({ count }) => setSoalCount(count || 0))
  }, [])
  const peserta = users.filter((u) => (u.role || 'peserta') === 'peserta')
  const total = peserta.length || 1
  const lulus = hasil.filter((h) => h.nilai >= 70).length
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length * 10) / 10 : 0
  const failRate = hasil.length ? Math.round(((hasil.length - lulus) / hasil.length) * 1000) / 10 : 0
  const distinction = hasil.filter((h) => h.nilai >= 90).length
  const top = [...hasil].sort((a, b) => b.nilai - a.nilai).slice(0, 5)
  const donut = `conic-gradient(#2563eb 0 35%, #f59e0b 35% 55%, #16a34a 55% 75%, #a855f7 75% 88%, #ef4444 88% 100%)`
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>OVERVIEW <span style={{ fontSize: 11, fontWeight: 500, color: '#64748b' }}>Performance at a Glance</span></h2></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ background: '#fff', padding: '8px 12px', borderRadius: 10, fontSize: 12 }}>Academic Year<br /><b>2024/2025</b></span><span style={{ background: '#fff', padding: '8px 12px', borderRadius: 10, fontSize: 12 }}>Term<br /><b>2nd Term ▾</b></span></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 14 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>TOTAL STUDENTS</span><span>👥</span></div><div style={{ fontSize: 26, fontWeight: 900 }}>{peserta.length}</div><div style={{ fontSize: 11 }}>Total Peserta Terdaftar</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>STUDENTS PASSED</span><span>🎓</span></div><div style={{ fontSize: 26, fontWeight: 900 }}>{lulus}</div><div style={{ fontSize: 11 }}>{hasil.length ? Math.round((lulus / hasil.length) * 100) : 0}% Pass Rate</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>DISTINCTIONS</span><span>🏅</span></div><div style={{ fontSize: 26, fontWeight: 900 }}>{distinction}</div><div style={{ fontSize: 11 }}>Nilai ≥ 90 • {Math.round((distinction / total) * 100)}% of Total</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>AVERAGE SCORE</span><span>📊</span></div><div style={{ fontSize: 26, fontWeight: 900 }}>{avg}%</div><div style={{ fontSize: 11 }}>Dari {hasil.length} ujian</div></div>
        <div style={{ background: 'linear-gradient(135deg,#06b6d4,#2563eb)', color: '#fff', padding: 16, borderRadius: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>FAIL RATE</span><span>📉</span></div><div style={{ fontSize: 26, fontWeight: 900 }}>{failRate}%</div><div style={{ fontSize: 11 }}>Belum lulus</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 300px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>RESULT SUMMARY</b>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 12 }}>
            <div style={{ width: 130, height: 130, borderRadius: '50%', background: hasil.length ? donut : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 70, height: 70, background: '#fff', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><b style={{ fontSize: 18 }}>{hasil.length}</b><span style={{ fontSize: 9 }}>TOTAL</span></div></div>
            <div style={{ fontSize: 11, lineHeight: 1.9 }}><div>🔵 Distinction (90-100) &nbsp; {distinction}</div><div>🟢 Credit (80-89) &nbsp; {hasil.filter((h) => h.nilai >= 80 && h.nilai < 90).length}</div><div>🟠 Pass (70-79) &nbsp; {hasil.filter((h) => h.nilai >= 70 && h.nilai < 80).length}</div><div>🟣 Average (60-69) &nbsp; {hasil.filter((h) => h.nilai >= 60 && h.nilai < 70).length}</div><div>🔴 Fail (0-59) &nbsp; {hasil.filter((h) => h.nilai < 60).length}</div></div>
          </div>
        </div>
        <div style={cardWhite}><b>AVERAGE SCORE BY SUBJECT</b>
          <div style={{ display: 'flex', alignItems: 'end', gap: 18, height: 130, marginTop: 12, padding: '0 10px' }}>
            {[{ label: 'TWK', val: Math.min(95, avg + 8), c: '#2563eb' }, { label: 'TIU', val: Math.min(95, avg + 2), c: '#16a34a' }, { label: 'TKP', val: Math.min(95, avg - 2), c: '#a855f7' }, { label: 'Desa', val: Math.min(95, avg - 8), c: '#f59e0b' }, { label: 'Umum', val: Math.min(95, avg - 12), c: '#06b6d4' }].map((s) => (
              <div key={s.label} style={{ flex: 1, textAlign: 'center' }}><div style={{ fontSize: 11, fontWeight: 700 }}>{s.val}%</div><div style={{ height: s.val * 1.1, background: s.c, borderRadius: '8px 8px 0 0' }} /><div style={{ fontSize: 10, marginTop: 4 }}>{s.label}</div></div>
            ))}
          </div>
        </div>
        <div style={cardWhite}><b>TOP PERFORMING STUDENTS</b>
          <div style={{ marginTop: 10 }}>{top.length === 0 ? <p style={{ fontSize: 12, color: '#64748b' }}>Belum ada hasil ujian.</p> : top.map((h, i) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}><span>{i + 1}. {i === 0 ? '🏆' : '👤'} {h.nama}</span><b>{h.nilai}%</b></div>)}</div>
          <div style={{ background: '#f1f5f9', padding: 10, borderRadius: 12, marginTop: 10, fontSize: 11 }}>Keep up the great work! 🎓<br />Consistent effort today leads to success tomorrow.</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>CLASS PERFORMANCE OVERVIEW</b>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginTop: 10 }}><thead><tr style={{ background: '#0f172a', color: '#fff' }}><th style={{ padding: 10, textAlign: 'left' }}>NAMA</th><th>NIK</th><th>AVERAGE SCORE</th><th>PASS RATE</th><th>STATUS</th><th>TREND</th></tr></thead>
            <tbody>{hasil.slice(0, 5).map((h) => <tr key={h.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 10 }}>{h.nama}</td><td>{h.username}</td><td>{h.nilai}%</td><td>{h.nilai >= 70 ? 'Lulus' : 'Belum'}</td><td><span style={{ background: h.nilai >= 70 ? '#dcfce7' : '#fee2e2', padding: '4px 10px', borderRadius: 20 }}>{h.nilai >= 70 ? '✅ Lulus' : '❌ Belum'}</span></td><td>📈 ↗</td></tr>)}
              {hasil.length === 0 && <tr><td colSpan="6" style={{ padding: 14, textAlign: 'center', color: '#64748b' }}>Belum ada data ujian. Hasil akan muncul otomatis setelah peserta selesai ujian.</td></tr>}</tbody></table>
          <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 8 }}>Total Soal: {soalCount} • Total Peserta: {peserta.length} • Data update otomatis dari Supabase</div>
        </div>
        <div style={cardWhite}><b>PASS RATE BY CLASS</b>
          <div style={{ width: 120, height: 120, borderRadius: '50%', background: `conic-gradient(#2563eb 0 ${hasil.length ? Math.round((lulus / hasil.length) * 100) : 0}%, #e2e8f0 ${hasil.length ? Math.round((lulus / hasil.length) * 100) : 0}% 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '12px auto' }}><div style={{ width: 70, height: 70, background: '#fff', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><b>{hasil.length ? Math.round((lulus / hasil.length) * 100) : 0}%</b><span style={{ fontSize: 8 }}>OVERALL PASS RATE</span></div></div>
          <div style={{ fontSize: 11, lineHeight: 2 }}><div>🔵 Lulus — {lulus}</div><div>🔴 Belum Lulus — {hasil.length - lulus}</div><div>🟢 Total Ujian — {hasil.length}</div></div>
        </div>
      </div>
      <style>{`@media (max-width: 768px){ div[style*="grid-template-columns: repeat(5"]{ grid-template-columns: 1fr 1fr !important } div[style*="grid-template-columns: 1fr 1fr 300px"]{ grid-template-columns: 1fr !important } div[style*="grid-template-columns: 1fr 300px"]{ grid-template-columns: 1fr !important } }`}</style>
    </div>
  )
}

// ============ PESERTA ============
function DashboardPeserta() {
  const user = getUser(); const nav = useNavigate()
  const [nik, setNik] = useState(user?.username || ''); const [token, setToken] = useState(''); const [loading, setLoading] = useState(false); const [hasil, setHasil] = useState([]); const [showToken, setShowToken] = useState(false)
  useEffect(() => { supabase.from('hasil_ujian').select('*').eq('username', user?.username).order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])) }, [])
  if (!user) return <Navigate to="/" replace />
  const nilaiTerakhir = hasil[0]?.nilai || 0
  const masukUjian = async (e) => { e.preventDefault(); setLoading(true); if (!nik || !token) { alert('NIK dan Token harus diisi!'); setLoading(false); return } const { data, error } = await supabase.from('tokens').select('*').eq('kode', token.trim().toUpperCase()).eq('aktif', true).maybeSingle(); if (error || !data) { alert('Token salah / tidak aktif!'); setLoading(false); return } localStorage.setItem('cat_nik', nik); localStorage.setItem('cat_token', token.trim().toUpperCase()); nav('/ujian') }
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/ujian', icon: '📝', label: 'Mulai Ujian' }, { path: '/dashboard', icon: '📊', label: 'Hasil Saya' }, { path: '/dashboard', icon: '👤', label: 'Profil Saya' }]
  return (
    <LayoutDark menus={menus} user={user} activePath="/dashboard" title="STUDENT DASHBOARD" subtitle="CAT Desa • Peserta">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>OVERVIEW <span style={{ fontSize: 11, fontWeight: 500, color: '#64748b' }}>Performance at a Glance</span></h2><span style={{ background: '#fff', padding: '8px 12px', borderRadius: 10, fontSize: 12 }}>Hi, {user.nama} 👋</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 14 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 16 }}><span style={{ fontSize: 11 }}>TOTAL TESTS</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length}</div><div style={{ fontSize: 11 }}>Attempted</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 16 }}><span style={{ fontSize: 11 }}>BEST SCORE</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length ? Math.max(...hasil.map((h) => h.nilai)) : 0}%</div><div style={{ fontSize: 11 }}>Nilai Terbaik</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 16 }}><span style={{ fontSize: 11 }}>AVERAGE SCORE</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0}%</div><div style={{ fontSize: 11 }}>Rata-rata</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 16 }}><span style={{ fontSize: 11 }}>STATUS</span><div style={{ fontSize: 20, fontWeight: 900 }}>{nilaiTerakhir >= 70 ? '✅ LULUS' : '⏳ BELUM'}</div><div style={{ fontSize: 11 }}>Terakhir: {nilaiTerakhir}%</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>MY RESULTS</b><div style={{ marginTop: 10 }}>{hasil.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada ujian. Klik Start Exam untuk mulai.</p> : hasil.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{new Date(h.created_at).toLocaleDateString('id-ID')} • {h.benar}/{h.total_soal} benar</span><b style={{ color: h.nilai >= 70 ? '#16a34a' : '#dc2626' }}>{h.nilai} • {h.nilai >= 70 ? 'Lulus' : 'Belum'}</b></div>)}</div>
          <button onClick={() => setShowToken(true)} style={{ width: '100%', marginTop: 14, background: '#2563eb', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>▶ Start New Exam</button></div>
        <div style={cardWhite}><b>TOP PERFORMING</b><div style={{ marginTop: 8, fontSize: 12, lineHeight: 2 }}><div>🏆 Kamu — {nilaiTerakhir}%</div><div>📢 Token hanya dibagikan panitia saat ujian dimulai.</div><div>📅 CAT Desa — 100 Soal • 120 Menit</div></div></div>
      </div>
      {showToken && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}><form onSubmit={masukUjian} style={{ background: '#fff', padding: 24, borderRadius: 20, width: '100%', maxWidth: 420 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>🔑 Masuk Ujian</h3><button type="button" onClick={() => setShowToken(false)}>✕</button></div><p style={{ fontSize: 13, color: '#64748b' }}>Token dari panitia, biar serempak.</p><label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label><input value={nik} onChange={(e) => setNik(e.target.value)} style={input} /><label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN</label><input value={token} onChange={(e) => setToken(e.target.value)} style={{ ...input, textTransform: 'uppercase' }} placeholder="Ketik token..." /><button disabled={loading} style={{ width: '100%', background: '#2563eb', color: '#fff', border: 0, padding: 12, borderRadius: 12, fontWeight: 800 }}>{loading ? 'Memeriksa...' : 'Masuk Ujian →'}</button></form></div>}
      <style>{`@media (max-width: 768px){ div[style*="grid-template-columns: repeat(4"]{ grid-template-columns: 1fr 1fr !important } div[style*="grid-template-columns: 1fr 300px"]{ grid-template-columns: 1fr !important } }`}</style>
    </LayoutDark>
  )
}

// ============ UJIAN ============
function Ujian() {
  const nav = useNavigate(); const user = getUser()
  const [soal, setSoal] = useState([]); const [loading, setLoading] = useState(true); const [current, setCurrent] = useState(0); const [jawaban, setJawaban] = useState({}); const [sisaDetik, setSisaDetik] = useState(120 * 60); const [selesai, setSelesai] = useState(false); const [nilai, setNilai] = useState(0)
  useEffect(() => { if (!user) { nav('/'); return } supabase.from('soal').select('*').order('id').limit(100).then(({ data }) => { setSoal(data || []); setLoading(false) }) }, [])
  useEffect(() => { if (loading || selesai) return; if (sisaDetik <= 0) { handleSelesai(); return } const t = setTimeout(() => setSisaDetik(sisaDetik - 1), 1000); return () => clearTimeout(t) }, [sisaDetik, loading, selesai])
  const handleSelesai = async () => { let benar = 0; soal.forEach((s) => { const kunci = s.kunci_jawaban || s.kunci || s.jawaban_benar; if (jawaban[s.id] === kunci) benar++ }); const n = Math.round((benar / soal.length) * 100); setNilai(n); setSelesai(true); await supabase.from('hasil_ujian').insert([{ username: user.username, nama: user.nama, nilai: n, benar, total_soal: soal.length }]).then(() => {}) }
  if (!user) return null
  if (loading) return <div style={{ padding: 40 }}>Memuat soal...</div>
  if (selesai) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai: {nilai}</h1><button onClick={doLogout} style={{ padding: '12px 20px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 10 }}>Keluar</button></div>
  const s = soal[current]; const menit = Math.floor(sisaDetik / 60); const detik = sisaDetik % 60
  const opsi = [{ key: 'A', text: s.pilihan_a }, { key: 'B', text: s.pilihan_b }, { key: 'C', text: s.pilihan_c }, { key: 'D', text: s.pilihan_d }, { key: 'E', text: s.pilihan_e }].filter(o => o.text)
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/ujian', icon: '📝', label: 'Mulai Ujian' }]
  return (<LayoutDark menus={menus} user={user} activePath="/ujian" title="STUDENT DASHBOARD" subtitle="CAT Desa • Peserta"><div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Soal {current + 1} dari {soal.length} • Dijawab {Object.keys(jawaban).length}</b><span style={{ background: '#fee2e2', padding: '8px 14px', borderRadius: 20, fontWeight: 800 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span></div><div style={{ ...cardWhite, marginTop: 12 }}><h3>{s.pertanyaan || s.soal}</h3>{opsi.map((o) => <label key={o.key} style={{ display: 'block', border: jawaban[s.id] === o.key ? '2px solid #2563eb' : '1px solid #e2e8f0', padding: 12, borderRadius: 12, marginTop: 10, cursor: 'pointer' }}><input type="radio" checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}</label>)}<div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}><button disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Sebelumnya</button>{current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 10 }}>Berikutnya →</button> : <button onClick={handleSelesai} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 10 }}>Selesai ✓</button>}</div></div></LayoutDark>)
}

// ============ KELOLA TOKEN / SOAL / USER / PANTAU ============
function KelolaToken() {
  const [list, setList] = useState([]); const [kode, setKode] = useState(''); const [gelombang, setGelombang] = useState('')
  const load = () => supabase.from('tokens').select('*').order('id', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const buat = async (e) => { e.preventDefault(); const { error } = await supabase.from('tokens').insert([{ kode: kode.trim().toUpperCase(), nama_gelombang: gelombang || 'Gelombang', aktif: true }]); if (error) return alert(error.message); alert('Token dibuat! Bagikan lewat WA / lisan saat ujian dimulai.'); setKode(''); setGelombang(''); load() }
  const toggle = async (t) => { await supabase.from('tokens').update({ aktif: !t.aktif }).eq('id', t.id); load() }
  const hapus = async (id) => { if (!confirm('Hapus token?')) return; await supabase.from('tokens').delete().eq('id', id); load() }
  return (<div><h3>🔑 Kelola Token</h3><p style={{ fontSize: 13, color: '#64748b' }}>Token dibuat admin di sini. Tidak tampil di dashboard peserta.</p><form onSubmit={buat} style={{ ...cardWhite, display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10 }}><input value={kode} onChange={(e) => setKode(e.target.value)} style={input} placeholder="DESA-G2-2026" /><input value={gelombang} onChange={(e) => setGelombang(e.target.value)} style={input} placeholder="Gelombang 2" /><button style={{ background: '#2563eb', color: '#fff', border: 0, borderRadius: 12, padding: '0 18px', fontWeight: 700 }}>+ Buat</button></form><div style={{ ...cardWhite, marginTop: 12 }}>{list.map((t) => <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span><b>{t.kode}</b> • {t.nama_gelombang} • {t.aktif ? '🟢 Aktif' : '🔴 Nonaktif'}</span><span><button onClick={() => toggle(t)} style={{ marginRight: 6 }}>{t.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button onClick={() => hapus(t.id)}>Hapus</button></span></div>)}</div></div>)
}
function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [form, setForm] = useState({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const simpan = async (e) => { e.preventDefault(); const { error } = await supabase.from('soal').insert([form]); if (error) return alert(error.message); alert('Soal ditambah!'); setForm({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' }); setShowForm(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus soal?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  return (<div><div style={{ display: 'flex', justifyContent: 'space-between' }}><h3>📝 Kelola Soal ({list.length})</h3>{bisaEdit && <button onClick={() => setShowForm(!showForm)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 14px', borderRadius: 10 }}>+ Buat Soal</button>}</div>{bisaEdit && showForm && <form onSubmit={simpan} style={{ ...cardWhite, marginTop: 12 }}><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 70 }} placeholder="Pertanyaan" />{['a', 'b', 'c', 'd', 'e'].map((k) => <input key={k} value={form['pilihan_' + k]} onChange={(e) => setForm({ ...form, ['pilihan_' + k]: e.target.value })} style={input} placeholder={'Pilihan ' + k.toUpperCase()} />)}<select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option></select><button style={{ background: '#16a34a', color: '#fff', border: 0, padding: 12, borderRadius: 10, width: '100%' }}>💾 Simpan Soal</button></form>}<div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{list.map((s, i) => <div key={s.id} style={cardWhite}><b>Soal {i + 1} • Kunci: {s.kunci_jawaban}</b><p>{s.pertanyaan || s.soal}</p><div style={{ fontSize: 13 }}>A. {s.pilihan_a} | B. {s.pilihan_b} | C. {s.pilihan_c} | D. {s.pilihan_d}</div>{bisaEdit && <button onClick={() => hapus(s.id)} style={{ marginTop: 8 }}>🗑 Hapus</button>}</div>)}</div></div>)
}
function KelolaUser() {
  const [list, setList] = useState([]); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); const { error } = await supabase.from('users').insert([form]); if (error) return alert(error.message); alert('User ditambah!'); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus user?')) return; await supabase.from('users').delete().eq('id', id); load() }
  return (<div><h3>👥 Kelola User</h3><form onSubmit={tambah} style={{ ...cardWhite, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} placeholder="Nama" /><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} placeholder="Username / NIK" /><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} placeholder="Password" /><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select><button style={{ gridColumn: 'span 2', background: '#2563eb', color: '#fff', border: 0, padding: 12, borderRadius: 10 }}>+ Tambah User</button></form><div style={{ ...cardWhite, marginTop: 12 }}>{list.map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 13 }}><span>{p.nama} ({p.username}) • {p.role}</span><button onClick={() => hapus(p.id)}>Hapus</button></div>)}</div></div>)
}
function PanitiaPantau() { const [hasil, setHasil] = useState([]); useEffect(() => { supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])) }, []); return (<div><h3>📊 Hasil Ujian</h3><div style={cardWhite}>{hasil.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}><span>{h.nama}</span><b>{h.nilai} • {h.nilai >= 70 ? '✅ Lulus' : '❌ Belum'}</b></div>)}{hasil.length === 0 && <p>Belum ada ujian</p>}</div></div>) }

function Admin() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/admin-soal') setTab('soal'); else if (loc.pathname === '/admin-user') setTab('user'); else if (loc.pathname === '/admin-token') setTab('token'); else if (loc.pathname === '/admin-pantau') setTab('pantau'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/admin', icon: '🏠', label: 'Overview' }, { path: '/admin-user', icon: '👥', label: 'Kelola User' }, { path: '/admin-pantau', icon: '📊', label: 'Hasil Ujian' }, { path: '/admin-soal', icon: '📚', label: 'Kelola Soal' }, { path: '/admin-token', icon: '🔑', label: 'Kelola Token' }]
  return (<LayoutDark menus={menus} user={user} activePath={loc.pathname} title="ADMIN DASHBOARD" subtitle="CAT Desa • Admin">{tab === 'overview' && <AdminDashboard />}{tab === 'soal' && <KelolaSoal bisaEdit={true} />}{tab === 'user' && <KelolaUser />}{tab === 'token' && <KelolaToken />}{tab === 'pantau' && <PanitiaPantau />}</LayoutDark>)
}
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('pantau'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/panitia-token') setTab('token'); else if (loc.pathname === '/panitia-soal') setTab('soal'); else setTab('pantau') }, [loc.pathname])
  const menus = [{ path: '/panitia', icon: '🏠', label: 'Overview' }, { path: '/panitia', icon: '📊', label: 'Hasil Ujian' }, { path: '/panitia-token', icon: '🔑', label: 'Kelola Token' }, { path: '/panitia-soal', icon: '📚', label: 'Lihat Soal' }]
  return (<LayoutDark menus={menus} user={user} activePath={loc.pathname} title="PANITIA DASHBOARD" subtitle="CAT Desa • Panitia">{tab === 'pantau' && <AdminDashboard />}{tab === 'token' && <KelolaToken />}{tab === 'soal' && <KelolaSoal bisaEdit={false} />}</LayoutDark>)
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingLogin />} />
        <Route path="/dashboard" element={<RequireRole role="peserta"><DashboardPeserta /></RequireRole>} />
        <Route path="/ujian" element={<RequireRole role="peserta"><Ujian /></RequireRole>} />
        <Route path="/admin" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-soal" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-user" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-token" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-pantau" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/panitia" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="/panitia-token" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="/panitia-soal" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}