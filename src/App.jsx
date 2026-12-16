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
const card = { background: '#fff', padding: 18, borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }
const input = { width: '100%', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, margin: '4px 0 10px', boxSizing: 'border-box', fontSize: 14 }

// ================= LAYOUT: SIDEBAR LAPTOP + BOTTOM NAV HP =================
function Layout({ title, color, menus, children, user }) {
  const nav = useNavigate(); const loc = useLocation()
  const isActive = (p) => loc.pathname === p
  return (
    <div style={{ minHeight: '100vh', background: '#f6f8ff', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex' }}>
      <aside className="sidebar-desktop" style={{ width: 250, minWidth: 250, background: '#fff', padding: '18px 14px', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', borderRight: '1px solid #eef2ff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px 18px' }}>
          <div style={{ width: 38, height: 38, background: '#f59e0b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🎓</div>
          <div><div style={{ fontWeight: 900, fontSize: 16, color: '#1e3a8a' }}>CAT DESA</div><div style={{ fontSize: 10, color: '#94a3b8', letterSpacing: 1 }}>ONLINE EXAM PORTAL</div></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {menus.map((m) => (
            <button key={m.path} onClick={() => nav(m.path)} style={{ textAlign: 'left', padding: '11px 14px', borderRadius: 12, border: 0, background: isActive(m.path) ? '#1e40af' : 'transparent', color: isActive(m.path) ? '#fff' : '#475569', fontWeight: isActive(m.path) ? 700 : 500, cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10, alignItems: 'center' }}><span>{m.icon}</span> {m.label} {isActive(m.path) && <span style={{ marginLeft: 'auto' }}>›</span>}</button>
          ))}
          <button onClick={doLogout} style={{ textAlign: 'left', padding: '11px 14px', borderRadius: 12, border: 0, background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10 }}>🚪 Logout</button>
        </div>
        <div style={{ marginTop: 'auto', background: 'linear-gradient(135deg,#fef3c7,#dbeafe)', padding: 14, borderRadius: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 28 }}>🎓🏆</div><b style={{ fontSize: 12 }}>Prepare. Practice. Perform.</b><p style={{ fontSize: 11, color: '#64748b', margin: '4px 0 0' }}>Excellence is every student's goal.</p>
        </div>
      </aside>
      <div style={{ flex: 1, minWidth: 0, paddingBottom: 100 }}>
        <div className="header-mobile" style={{ background: '#fff', padding: '12px 16px', display: 'none', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20 }}><b>🎓 CAT DESA</b><button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10 }}>Keluar</button></div>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '18px 20px 0' }}>{children}</div>
      </div>
      <nav className="bottom-nav" style={{ display: 'none', position: 'fixed', bottom: 14, left: 14, right: 14, background: '#111827', borderRadius: 24, padding: 8, zIndex: 30, boxShadow: '0 12px 30px rgba(0,0,0,0.3)', justifyContent: 'space-around' }}>
        {menus.map((m) => <button key={m.path} onClick={() => nav(m.path)} style={{ flex: 1, background: isActive(m.path) ? color : 'transparent', color: '#fff', border: 0, borderRadius: 16, padding: '10px 2px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><span style={{ fontSize: 20 }}>{m.icon}</span><span style={{ fontSize: 10 }}>{m.label}</span></button>)}
      </nav>
      <style>{`@media (max-width: 768px){ .sidebar-desktop{ display:none !important } .header-mobile{ display:flex !important } .bottom-nav{ display:flex !important } }`}</style>
    </div>
  )
}

// ================= DASHBOARD PESERTA - MIRIP LAMPIRAN =================
function Dashboard() {
  const user = getUser(); const nav = useNavigate()
  const [nik, setNik] = useState(user?.username || ''); const [token, setToken] = useState(''); const [loading, setLoading] = useState(false)
  const [hasil, setHasil] = useState([]); const [totalSoal, setTotalSoal] = useState(0); const [search, setSearch] = useState('')
  const [showTokenModal, setShowTokenModal] = useState(false)
  useEffect(() => {
    supabase.from('hasil_ujian').select('*').eq('username', user?.username).order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('soal').select('*', { count: 'exact', head: true }).then(({ count }) => setTotalSoal(count || 0))
  }, [])
  if (!user) return <Navigate to="/" replace />
  const nilaiTerakhir = hasil[0]?.nilai || 0
  const rataRata = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const masukUjian = async (e) => {
    e.preventDefault(); setLoading(true)
    if (!nik || !token) { alert('NIK dan Token harus diisi!'); setLoading(false); return }
    const { data, error } = await supabase.from('tokens').select('*').eq('kode', token.trim().toUpperCase()).eq('aktif', true).maybeSingle()
    if (error || !data) { alert('Token salah / tidak aktif! Minta token terbaru ke panitia.'); setLoading(false); return }
    localStorage.setItem('cat_nik', nik); localStorage.setItem('cat_token', token.trim().toUpperCase()); nav('/ujian')
  }
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Dashboard' }, { path: '/ujian', icon: '📝', label: 'Start Exam' }, { path: '/dashboard', icon: '📊', label: 'Results' }, { path: '/dashboard', icon: '👤', label: 'Profile' }]
  return (
    <Layout title="PESERTA" color="#1e40af" menus={menus} user={user}>
      {/* TOP BAR - SEARCH + PROFILE */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div><h2 style={{ margin: 0, fontSize: 20, color: '#1e3a8a' }}>Online Exam Portal</h2><p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>Smart Exams, Better Future</p></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search here..." style={{ padding: '10px 16px', borderRadius: 20, border: '1px solid #e2e8f0', background: '#fff', width: 220, outline: 'none' }} />
          <span style={{ background: '#fff', padding: '8px 10px', borderRadius: '50%' }}>🔔</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#fff', padding: '6px 12px 6px 6px', borderRadius: 20 }}><div style={{ width: 32, height: 32, background: '#f59e0b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div><div><div style={{ fontSize: 12, fontWeight: 700 }}>Hi, {user.nama?.split(' ')[0]}</div><div style={{ fontSize: 10, color: '#64748b' }}>Student</div></div></div>
        </div>
      </div>

      {/* BANNER WELCOME - MIRIP LAMPIRAN */}
      <div style={{ background: 'linear-gradient(135deg,#1e40af,#3b82f6,#06b6d4)', borderRadius: 20, padding: '22px 26px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: 520 }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>Welcome Back, {user.nama} 👋</h2>
          <p style={{ fontSize: 13, opacity: 0.9, margin: '6px 0 14px' }}>Ready to test your knowledge? Start your exam and track your performance.</p>
          <button onClick={() => setShowTokenModal(true)} style={{ background: '#fff', color: '#1e40af', border: 0, padding: '10px 18px', borderRadius: 20, fontWeight: 800, cursor: 'pointer', fontSize: 13 }}>▶ Start New Exam</button>
        </div>
        <div style={{ textAlign: 'right', background: '#fff', color: '#111', padding: '12px 16px', borderRadius: 16, minWidth: 130 }}>
          <div style={{ fontSize: 11, color: '#64748b' }}>Time Left</div><div style={{ fontSize: 20, fontWeight: 900 }}>02:00:00</div><div style={{ fontSize: 11, color: '#64748b' }}>Aptitude Test</div>
          <div style={{ marginTop: 8, background: '#fef3c7', padding: '6px', borderRadius: 10 }}><div style={{ fontSize: 10 }}>Your Score</div><div style={{ fontSize: 18, fontWeight: 900, color: '#f59e0b' }}>{nilaiTerakhir}%</div></div>
        </div>
      </div>

      {/* 4 KARTU - START / LIVE / RESULTS / ANALYTICS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 16 }}>
        <div style={card}><div style={{ fontSize: 28 }}>📝</div><b>Start Exam</b><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 10px' }}>Attempt a new exam</p><button onClick={() => setShowTokenModal(true)} style={{ width: '100%', background: '#2563eb', color: '#fff', border: 0, padding: 10, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Start Now</button></div>
        <div style={card}><div style={{ fontSize: 28 }}>📡</div><b>Live Test</b><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 10px' }}>{totalSoal} Soal • Live ongoing</p><button onClick={() => setShowTokenModal(true)} style={{ width: '100%', background: '#16a34a', color: '#fff', border: 0, padding: 10, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Join Now</button></div>
        <div style={card}><div style={{ fontSize: 28 }}>📊</div><b>Results</b><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 10px' }}>View your results</p><button onClick={() => document.getElementById('hasil')?.scrollIntoView({ behavior: 'smooth' })} style={{ width: '100%', background: '#7c3aed', color: '#fff', border: 0, padding: 10, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>View Results</button></div>
        <div style={card}><div style={{ fontSize: 28 }}>📈</div><b>Analytics</b><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 10px' }}>Track performance</p><button style={{ width: '100%', background: '#f59e0b', color: '#fff', border: 0, padding: 10, borderRadius: 10, fontWeight: 700 }}>View Analytics</button></div>
      </div>

      {/* PERFORMANCE + PROFILE + UPCOMING */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 14, marginTop: 14 }}>
        <div>
          <div style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Performance Overview</b><span style={{ fontSize: 12, color: '#64748b' }}>This Month ▾</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 14 }}>
              <div style={{ background: '#eff6ff', padding: 12, borderRadius: 12, textAlign: 'center' }}><div style={{ fontSize: 20 }}>📘</div><div style={{ fontWeight: 800 }}>{hasil.length}</div><div style={{ fontSize: 11 }}>Test Attempted</div></div>
              <div style={{ background: '#f0fdf4', padding: 12, borderRadius: 12, textAlign: 'center' }}><div style={{ fontSize: 20 }}>🎯</div><div style={{ fontWeight: 800 }}>{rataRata}%</div><div style={{ fontSize: 11 }}>Average Score</div></div>
              <div style={{ background: '#faf5ff', padding: 12, borderRadius: 12, textAlign: 'center' }}><div style={{ fontSize: 20 }}>✅</div><div style={{ fontWeight: 800 }}>{hasil.filter((h) => h.nilai >= 70).length}/{hasil.length}</div><div style={{ fontSize: 11 }}>Tests Qualified</div></div>
              <div style={{ background: '#fff7ed', padding: 12, borderRadius: 12, textAlign: 'center' }}><div style={{ fontSize: 20 }}>⏰</div><div style={{ fontWeight: 800 }}>{totalSoal}</div><div style={{ fontSize: 11 }}>Total Soal</div></div>
            </div>
            <div id="hasil" style={{ marginTop: 16 }}><b style={{ fontSize: 13 }}>Hasil Terakhir</b>
              {hasil.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada ujian. Klik Start Exam untuk mulai.</p> : hasil.slice(0, 3).map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{h.nama} • {new Date(h.created_at).toLocaleDateString('id-ID')}</span><b style={{ color: h.nilai >= 70 ? '#16a34a' : '#dc2626' }}>{h.nilai} • {h.nilai >= 70 ? 'Lulus' : 'Belum Lulus'}</b></div>)}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={card}><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><div style={{ width: 56, height: 56, background: '#fef3c7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>👤</div><div><b>{user.nama}</b><div style={{ fontSize: 11, color: '#64748b' }}>NIK: {user.username}</div><div style={{ fontSize: 11, color: '#64748b' }}>Peserta • CAT Desa</div></div></div><div style={{ marginTop: 12 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>Profile Completion</span><b>{nilaiTerakhir}%</b></div><div style={{ height: 8, background: '#e2e8f0', borderRadius: 20, marginTop: 6 }}><div style={{ width: nilaiTerakhir + '%', height: '100%', background: '#2563eb', borderRadius: 20 }} /></div></div></div>
          <div style={card}><div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Upcoming Tests</b><span style={{ fontSize: 12, color: '#2563eb' }}>View All</span></div><div style={{ fontSize: 13, marginTop: 10, lineHeight: 2 }}><div>📅 <b>CAT Desa</b> — 100 Soal • 120 Menit <span style={{ background: '#dcfce7', padding: '2px 8px', borderRadius: 20, fontSize: 11 }}>Live</span></div><div>📅 <b>Try Out</b> — Latihan • Gratis <span style={{ background: '#fef9c7', padding: '2px 8px', borderRadius: 20, fontSize: 11 }}>Upcoming</span></div></div></div>
          <div style={card}><b>Announcements</b><p style={{ fontSize: 12, color: '#64748b' }}>📢 Token hanya dibagikan panitia saat ujian dimulai. Jangan bagikan token ke peserta lain. Siapkan KTP / NIK sebelum ujian.</p></div>
        </div>
      </div>

      {/* MODAL TOKEN - TIDAK MUNCUL DIAWAL, MUNCUL PAS KLIK START EXAM */}
      {showTokenModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}>
          <form onSubmit={masukUjian} style={{ background: '#fff', padding: 26, borderRadius: 20, width: '100%', maxWidth: 420 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>🔑 Masuk Ujian</h3><button type="button" onClick={() => setShowTokenModal(false)} style={{ border: 0, background: '#f1f5f9', borderRadius: '50%', width: 30, height: 30, cursor: 'pointer' }}>✕</button></div>
            <p style={{ fontSize: 13, color: '#64748b' }}>Token diberikan panitia saat ujian dimulai, biar serempak.</p>
            <label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label><input value={nik} onChange={(e) => setNik(e.target.value)} style={input} />
            <label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN GELOMBANG</label><input value={token} onChange={(e) => setToken(e.target.value)} style={{ ...input, textTransform: 'uppercase', letterSpacing: 1 }} placeholder="Ketik token dari panitia..." />
            <button disabled={loading} style={{ width: '100%', background: '#1e40af', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>{loading ? 'Memeriksa Token...' : 'Masuk Ujian →'}</button>
          </form>
        </div>
      )}
      <style>{`@media (max-width: 768px){ div[style*="grid-template-columns: repeat(4"]{ grid-template-columns: 1fr 1fr !important } div[style*="grid-template-columns: 1fr 300px"]{ grid-template-columns: 1fr !important } }`}</style>
    </Layout>
  )
}

// ================= UJIAN =================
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
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Dashboard' }, { path: '/ujian', icon: '📝', label: 'Start Exam' }]
  return (
    <Layout title="PESERTA" color="#1e40af" menus={menus} user={user}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b>Soal {current + 1} dari {soal.length} • Dijawab {Object.keys(jawaban).length}</b><span style={{ background: '#fee2e2', padding: '8px 14px', borderRadius: 20, fontWeight: 800 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span></div>
      <div style={{ ...card, marginTop: 14 }}><h3 style={{ lineHeight: 1.6 }}>{s.pertanyaan || s.soal}</h3>{opsi.map((o) => <label key={o.key} style={{ display: 'block', border: jawaban[s.id] === o.key ? '2px solid #2563eb' : '1px solid #e2e8f0', padding: 12, borderRadius: 12, marginTop: 10, cursor: 'pointer', background: jawaban[s.id] === o.key ? '#eff6ff' : '#fff' }}><input type="radio" checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}</label>)}<div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}><button disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Sebelumnya</button>{current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 10 }}>Berikutnya →</button> : <button onClick={handleSelesai} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 10 }}>Selesai ✓</button>}</div></div>
    </Layout>
  )
}

// ================= ADMIN & PANITIA - PAKAI LAYOUT SAMA =================
function KelolaToken() {
  const [list, setList] = useState([]); const [kode, setKode] = useState(''); const [gelombang, setGelombang] = useState('')
  const load = () => supabase.from('tokens').select('*').order('id', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const buat = async (e) => { e.preventDefault(); if (!kode.trim()) return alert('Kode token harus diisi!'); const { error } = await supabase.from('tokens').insert([{ kode: kode.trim().toUpperCase(), nama_gelombang: gelombang || 'Gelombang', aktif: true }]); if (error) return alert(error.message); alert('Token dibuat! Bagikan token lewat WA / lisan saat ujian dimulai.'); setKode(''); setGelombang(''); load() }
  const toggle = async (t) => { await supabase.from('tokens').update({ aktif: !t.aktif }).eq('id', t.id); load() }
  const hapus = async (id) => { if (!confirm('Hapus token?')) return; await supabase.from('tokens').delete().eq('id', id); load() }
  return (<div><h3>🔑 Kelola Token Ujian</h3><p style={{ fontSize: 13, color: '#64748b' }}>Token dibuat admin di sini. Tidak tampil di dashboard peserta.</p><form onSubmit={buat} style={{ ...card, display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10 }}><input value={kode} onChange={(e) => setKode(e.target.value)} style={input} placeholder="DESA-G2-2026" /><input value={gelombang} onChange={(e) => setGelombang(e.target.value)} style={input} placeholder="Gelombang 2" /><button style={{ background: '#2563eb', color: '#fff', border: 0, borderRadius: 12, padding: '0 18px', fontWeight: 700 }}>+ Buat Token</button></form><div style={{ ...card, marginTop: 14 }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr><th style={{ padding: 8, textAlign: 'left' }}>Kode</th><th style={{ textAlign: 'left' }}>Gelombang</th><th style={{ textAlign: 'left' }}>Status</th><th style={{ textAlign: 'left' }}>Aksi</th></tr></thead><tbody>{list.map((t) => <tr key={t.id}><td style={{ padding: 8 }}><b>{t.kode}</b></td><td>{t.nama_gelombang}</td><td>{t.aktif ? '🟢 Aktif' : '🔴 Nonaktif'}</td><td><button onClick={() => toggle(t)} style={{ padding: '6px 10px', borderRadius: 8, border: 0, background: '#eef2ff', marginRight: 6 }}>{t.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button onClick={() => hapus(t.id)} style={{ padding: '6px 10px', borderRadius: 8, border: 0, background: '#fee2e2', color: '#dc2626' }}>Hapus</button></td></tr>)}</tbody></table></div></div>)
}
function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [form, setForm] = useState({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const simpan = async (e) => { e.preventDefault(); const { error } = await supabase.from('soal').insert([form]); if (error) return alert(error.message); alert('Soal ditambah!'); setForm({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' }); setShowForm(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus soal?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  return (<div><div style={{ display: 'flex', justifyContent: 'space-between' }}><h3>📝 Kelola Soal ({list.length})</h3>{bisaEdit && <button onClick={() => setShowForm(!showForm)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 14px', borderRadius: 10 }}>+ Buat Soal</button>}</div>{bisaEdit && showForm && <form onSubmit={simpan} style={{ ...card, marginTop: 12 }}><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 70 }} placeholder="Pertanyaan" />{['a', 'b', 'c', 'd', 'e'].map((k) => <input key={k} value={form['pilihan_' + k]} onChange={(e) => setForm({ ...form, ['pilihan_' + k]: e.target.value })} style={input} placeholder={'Pilihan ' + k.toUpperCase()} />)}<select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option></select><button style={{ background: '#16a34a', color: '#fff', border: 0, padding: 12, borderRadius: 10, width: '100%' }}>💾 Simpan Soal</button></form>}<div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{list.map((s, i) => <div key={s.id} style={card}><b>Soal {i + 1} • Kunci: {s.kunci_jawaban}</b><p>{s.pertanyaan}</p><div style={{ fontSize: 13 }}>A. {s.pilihan_a} | B. {s.pilihan_b} | C. {s.pilihan_c} | D. {s.pilihan_d}</div>{bisaEdit && <button onClick={() => hapus(s.id)} style={{ marginTop: 8, background: '#fee2e2', color: '#dc2626', border: 0, padding: '6px 10px', borderRadius: 8 }}>Hapus</button>}</div>)}</div></div>)
}
function KelolaUser() {
  const [list, setList] = useState([]); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); const { error } = await supabase.from('users').insert([form]); if (error) return alert(error.message); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus user?')) return; await supabase.from('users').delete().eq('id', id); load() }
  return (<div><h3>👥 Kelola User</h3><form onSubmit={tambah} style={{ ...card, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} placeholder="Nama" /><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} placeholder="Username / NIK" /><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} placeholder="Password" /><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select><button style={{ gridColumn: 'span 2', background: '#2563eb', color: '#fff', border: 0, padding: 12, borderRadius: 10 }}>+ Tambah User</button></form><div style={{ ...card, marginTop: 12 }}>{list.map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{p.nama} ({p.username}) • {p.role}</span><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '6px 10px', borderRadius: 8 }}>Hapus</button></div>)}</div></div>)
}
function PantauPeserta() {
  const [hasil, setHasil] = useState([]); const [peserta, setPeserta] = useState([])
  useEffect(() => { supabase.from('users').select('*').eq('role', 'peserta').then(({ data }) => setPeserta(data || [])); supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])) }, [])
  const sudah = new Set(hasil.map((h) => h.username))
  return (<div><h3>📊 Pantau Peserta</h3><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}><div style={card}><div style={{ fontSize: 26, fontWeight: 800 }}>{peserta.length}</div>Total Peserta</div><div style={card}><div style={{ fontSize: 26, fontWeight: 800, color: '#16a34a' }}>{sudah.size}</div>Sudah Ujian</div><div style={card}><div style={{ fontSize: 26, fontWeight: 800, color: '#dc2626' }}>{peserta.length - sudah.size}</div>Belum Ujian</div></div><div style={{ ...card, marginTop: 12 }}>{hasil.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 13 }}><span>{h.nama}</span><b>{h.nilai} • {h.nilai >= 70 ? '✅ Lulus' : '❌ Belum'}</b></div>)}{hasil.length === 0 && <p style={{ fontSize: 13 }}>Belum ada yang ujian</p>}</div></div>)
}
function Admin() {
  const user = getUser(); const [tab, setTab] = useState('dashboard'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/admin-soal') setTab('soal'); else if (loc.pathname === '/admin-user') setTab('user'); else if (loc.pathname === '/admin-token') setTab('token'); else if (loc.pathname === '/admin-pantau') setTab('pantau'); else setTab('dashboard') }, [loc.pathname])
  const menus = [{ path: '/admin', icon: '🏠', label: 'Dashboard' }, { path: '/admin-soal', icon: '📝', label: 'Soal' }, { path: '/admin-user', icon: '👥', label: 'User' }, { path: '/admin-token', icon: '🔑', label: 'Token' }, { path: '/admin-pantau', icon: '📊', label: 'Pantau' }]
  return (<Layout title="ADMIN" color="#111827" menus={menus} user={user}>{tab === 'dashboard' && <div><h2>Dashboard Admin ⚙️</h2><p style={{ color: '#64748b', fontSize: 13 }}>Kelola dari sidebar / navigasi bawah.</p></div>}{tab === 'soal' && <KelolaSoal bisaEdit={true} />}{tab === 'user' && <KelolaUser />}{tab === 'token' && <KelolaToken />}{tab === 'pantau' && <PantauPeserta />}</Layout>)
}
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('pantau'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/panitia-token') setTab('token'); else if (loc.pathname === '/panitia-soal') setTab('soal'); else setTab('pantau') }, [loc.pathname])
  const menus = [{ path: '/panitia', icon: '📊', label: 'Pantau' }, { path: '/panitia-token', icon: '🔑', label: 'Token' }, { path: '/panitia-soal', icon: '📝', label: 'Soal' }]
  return (<Layout title="PANITIA" color="#f59e0b" menus={menus} user={user}>{tab === 'pantau' && <PantauPeserta />}{tab === 'token' && <KelolaToken />}{tab === 'soal' && <KelolaSoal bisaEdit={false} />}</Layout>)
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingLogin />} />
        <Route path="/dashboard" element={<RequireRole role="peserta"><Dashboard /></RequireRole>} />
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