import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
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
const card = { background: '#fff', padding: 20, borderRadius: 14, boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }
const input = { width: '100%', padding: 11, border: '1px solid #e2e8f0', borderRadius: 10, margin: '4px 0 10px', boxSizing: 'border-box', fontSize: 14 }
const btnPrimary = { padding: '10px 16px', background: '#4f46e5', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }
const btnDanger = { padding: '8px 12px', background: '#fee2e2', color: '#dc2626', border: 0, borderRadius: 8, fontWeight: 700, cursor: 'pointer' }
const btnGreen = { padding: '10px 16px', background: '#16a34a', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }

// ================= PESERTA =================
function Dashboard() {
  const user = getUser(); const nav = useNavigate()
  const [nik, setNik] = useState(user?.username || ''); const [token, setToken] = useState('')
  if (!user) return <Navigate to="/" replace />
  const masukUjian = (e) => { e.preventDefault(); if (!nik || !token) return alert('NIK dan Token harus diisi!'); if (token.trim() !== 'DESA-G1-2026') return alert('Token salah!'); localStorage.setItem('cat_nik', nik); localStorage.setItem('cat_token', token); nav('/ujian') }
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}><b>CAT DESA <span style={{ fontSize: 11, background: '#dcfce7', color: '#16a34a', padding: '4px 8px', borderRadius: 20 }}>PESERTA</span></b><div style={{ display: 'flex', gap: 10 }}><span>👤 {user.nama}</span><button onClick={doLogout} style={btnDanger}>Keluar</button></div></div>
      <div style={{ maxWidth: 1000, margin: '20px auto', padding: '0 20px' }}>
        <h2>Halo, {user.nama} 👋</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <form onSubmit={masukUjian} style={card}><h3>Masuk Ujian</h3><label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label><input value={nik} onChange={(e) => setNik(e.target.value)} style={input} /><label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN</label><input value={token} onChange={(e) => setToken(e.target.value)} style={input} placeholder="DESA-G1-2026" /><button style={{ ...btnPrimary, width: '100%' }}>Masuk Ujian →</button></form>
          <div style={card}><h3>Tata Tertib</h3><ul style={{ fontSize: 13, lineHeight: 1.8 }}><li>100 Soal, 120 Menit</li><li>Dilarang buka tab lain</li><li>Kerjakan mandiri</li></ul><div style={{ background: '#eef2ff', padding: 12, borderRadius: 10, fontSize: 12 }}>Token: <b>DESA-G1-2026</b></div></div>
        </div>
      </div>
    </div>
  )
}

// ================= UJIAN =================
function Ujian() {
  const nav = useNavigate(); const user = getUser()
  const [soal, setSoal] = useState([]); const [loading, setLoading] = useState(true); const [current, setCurrent] = useState(0); const [jawaban, setJawaban] = useState({}); const [sisaDetik, setSisaDetik] = useState(120 * 60); const [selesai, setSelesai] = useState(false); const [nilai, setNilai] = useState(0)
  useEffect(() => { if (!user) { nav('/'); return } supabase.from('soal').select('*').order('id').limit(100).then(({ data }) => { setSoal(data || []); setLoading(false) }) }, [])
  useEffect(() => { if (loading || selesai) return; if (sisaDetik <= 0) { handleSelesai(); return } const t = setTimeout(() => setSisaDetik(sisaDetik - 1), 1000); return () => clearTimeout(t) }, [sisaDetik, loading, selesai])
  const handleSelesai = async () => {
    let benar = 0; soal.forEach((s) => { const kunci = s.kunci_jawaban || s.kunci || s.jawaban_benar; if (jawaban[s.id] === kunci) benar++ })
    const n = Math.round((benar / soal.length) * 100); setNilai(n); setSelesai(true)
    // Simpan hasil buat dipantau admin/panitia
    await supabase.from('hasil_ujian').insert([{ username: user.username, nama: user.nama, nilai: n, benar, total_soal: soal.length }]).then(() => {})
  }
  if (!user) return null
  if (loading) return <div style={{ padding: 40 }}>Memuat soal...</div>
  if (selesai) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai: {nilai}</h1><button onClick={doLogout} style={btnDanger}>Keluar</button></div>
  const s = soal[current]; const menit = Math.floor(sisaDetik / 60); const detik = sisaDetik % 60
  const opsi = [{ key: 'A', text: s.pilihan_a }, { key: 'B', text: s.pilihan_b }, { key: 'C', text: s.pilihan_c }, { key: 'D', text: s.pilihan_d }, { key: 'E', text: s.pilihan_e }].filter(o => o.text)
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}><b>Ujian - {user.nama}</b><div><span style={{ background: '#fee2e2', padding: '8px 12px', borderRadius: 20, fontWeight: 800 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span> <button onClick={doLogout} style={btnDanger}>Keluar</button></div></div>
      <div style={{ maxWidth: 900, margin: '20px auto', padding: '0 20px' }}><div style={card}><p>Soal {current + 1} dari {soal.length} • Dijawab {Object.keys(jawaban).length}</p><h3 style={{ lineHeight: 1.6 }}>{s.pertanyaan || s.soal}</h3>{opsi.map((o) => <label key={o.key} style={{ display: 'block', border: jawaban[s.id] === o.key ? '2px solid #4f46e5' : '1px solid #ddd', padding: 12, borderRadius: 10, marginTop: 10, cursor: 'pointer' }}><input type="radio" checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}</label>)}<div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}><button disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Sebelumnya</button>{current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={btnPrimary}>Berikutnya →</button> : <button onClick={handleSelesai} style={btnGreen}>Selesai ✓</button>}</div></div></div>
    </div>
  )
}

// ================= KOMPONEN BERSAMA ADMIN & PANITIA =================
function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const simpan = async (e) => {
    e.preventDefault()
    if (!form.pertanyaan || !form.pilihan_a || !form.pilihan_b) return alert('Pertanyaan + Pilihan A/B harus diisi!')
    const { error } = await supabase.from('soal').insert([form])
    if (error) return alert('Gagal: ' + error.message)
    alert('Soal berhasil ditambah!'); setForm({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' }); setShowForm(false); load()
  }
  const hapus = async (id) => { if (!confirm('Hapus soal ini?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3>📝 Kelola Soal ({list.length})</h3>{bisaEdit && <button onClick={() => setShowForm(!showForm)} style={btnPrimary}>{showForm ? 'Tutup Form' : '+ Buat Soal Baru'}</button>}</div>
      {bisaEdit && showForm && (
        <form onSubmit={simpan} style={{ ...card, marginTop: 12 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>PERTANYAAN</label><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 70 }} placeholder="Tulis soal di sini..." />
          {['a', 'b', 'c', 'd', 'e'].map((k) => <div key={k}><label style={{ fontSize: 12, fontWeight: 700 }}>PILIHAN {k.toUpperCase()} {k === 'e' && '(Opsional)'}</label><input value={form['pilihan_' + k]} onChange={(e) => setForm({ ...form, ['pilihan_' + k]: e.target.value })} style={input} placeholder={'Pilihan ' + k.toUpperCase()} /></div>)}
          <label style={{ fontSize: 12, fontWeight: 700 }}>KUNCI JAWABAN</label>
          <select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="E">E</option></select>
          <button style={btnGreen}>💾 Simpan Soal</button>
        </form>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
        {list.map((s, i) => (
          <div key={s.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Soal {i + 1}</b><span style={{ background: '#dcfce7', padding: '4px 10px', borderRadius: 20, fontSize: 12 }}>Kunci: {s.kunci_jawaban || s.kunci}</span></div>
            <p style={{ margin: '8px 0' }}>{s.pertanyaan || s.soal}</p>
            <div style={{ fontSize: 13, color: '#475569' }}>A. {s.pilihan_a} | B. {s.pilihan_b} | C. {s.pilihan_c} | D. {s.pilihan_d} {s.pilihan_e && '| E. ' + s.pilihan_e}</div>
            {bisaEdit && <div style={{ marginTop: 10 }}><button onClick={() => hapus(s.id)} style={btnDanger}>🗑 Hapus</button></div>}
          </div>
        ))}
        {list.length === 0 && <p>Belum ada soal. Klik + Buat Soal Baru.</p>}
      </div>
    </div>
  )
}

function KelolaUser({ bisaEdit }) {
  const [list, setList] = useState([]); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); if (!form.username || !form.password || !form.nama) return alert('Lengkapi semua!'); const { error } = await supabase.from('users').insert([form]); if (error) return alert('Gagal: ' + error.message); alert('User ditambah!'); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus user ini?')) return; await supabase.from('users').delete().eq('id', id); load() }
  return (
    <div>
      <h3>👥 Kelola User ({list.length})</h3>
      {bisaEdit && (
        <form onSubmit={tambah} style={{ ...card, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} placeholder="Nama Lengkap" />
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} placeholder="Username / NIK" />
          <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} placeholder="Password" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select>
          <button style={{ ...btnPrimary, gridColumn: 'span 2' }}>+ Tambah User</button>
        </form>
      )}
      <div style={{ ...card, marginTop: 14, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}><th style={{ padding: 8 }}>Nama</th><th>Username</th><th>Role</th>{bisaEdit && <th>Aksi</th>}</tr></thead>
          <tbody>{list.map((p) => <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 8 }}>{p.nama}</td><td>{p.username}</td><td>{p.role}</td>{bisaEdit && <td><button onClick={() => hapus(p.id)} style={btnDanger}>Hapus</button></td>}</tr>)}</tbody></table>
      </div>
    </div>
  )
}

function PantauPeserta() {
  const [hasil, setHasil] = useState([]); const [peserta, setPeserta] = useState([])
  useEffect(() => {
    supabase.from('users').select('*').eq('role', 'peserta').then(({ data }) => setPeserta(data || []))
    supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
  }, [])
  const sudahUjian = new Set(hasil.map((h) => h.username))
  return (
    <div>
      <h3>📊 Pantau Peserta & Hasil</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
        <div style={card}><div style={{ fontSize: 28, fontWeight: 800 }}>{peserta.length}</div><div>Total Peserta</div></div>
        <div style={card}><div style={{ fontSize: 28, fontWeight: 800, color: '#16a34a' }}>{sudahUjian.size}</div><div>Sudah Ujian</div></div>
        <div style={card}><div style={{ fontSize: 28, fontWeight: 800, color: '#dc2626' }}>{peserta.length - sudahUjian.size}</div><div>Belum Ujian</div></div>
      </div>
      <div style={{ ...card, marginTop: 14 }}>
        <h4>Hasil Ujian Terbaru</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}><th style={{ padding: 8 }}>Nama</th><th>NIK</th><th>Nilai</th><th>Benar</th><th>Status</th></tr></thead>
          <tbody>{hasil.map((h) => <tr key={h.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 8 }}>{h.nama}</td><td>{h.username}</td><td><b style={{ color: h.nilai >= 70 ? '#16a34a' : '#dc2626' }}>{h.nilai}</b></td><td>{h.benar}/{h.total_soal}</td><td>{h.nilai >= 70 ? '✅ Lulus' : '❌ Belum Lulus'}</td></tr>)}
            {hasil.length === 0 && <tr><td colSpan="5" style={{ padding: 12 }}>Belum ada yang selesai ujian. Hasil akan muncul otomatis setelah peserta klik Selesai.</td></tr>}</tbody></table>
      </div>
      <div style={{ ...card, marginTop: 14 }}>
        <h4>Status Semua Peserta</h4>
        {peserta.map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{p.nama} ({p.username})</span><span>{sudahUjian.has(p.username) ? '✅ Sudah Ujian' : '⏳ Belum Ujian'}</span></div>)}
      </div>
    </div>
  )
}

// ================= ADMIN LENGKAP =================
function Admin() {
  const user = getUser(); const [tab, setTab] = useState('dashboard')
  const [countUser, setCountUser] = useState(0); const [countSoal, setCountSoal] = useState(0)
  useEffect(() => { supabase.from('users').select('*', { count: 'exact', head: true }).then(({ count }) => setCountUser(count || 0)); supabase.from('soal').select('*', { count: 'exact', head: true }).then(({ count }) => setCountSoal(count || 0)) }, [])
  const tabBtn = (key, label) => <button onClick={() => setTab(key)} style={{ padding: '10px 16px', borderRadius: 10, border: 0, background: tab === key ? '#111827' : '#fff', color: tab === key ? '#fff' : '#333', fontWeight: 700, cursor: 'pointer' }}>{label}</button>
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#111827', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}><b>⚙️ ADMIN - CAT DESA</b><div style={{ display: 'flex', gap: 10 }}><span>👤 {user?.nama}</span><button onClick={doLogout} style={{ background: '#fff', color: '#111827', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700 }}>Keluar</button></div></div>
      <div style={{ maxWidth: 1050, margin: '16px auto', padding: '0 20px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>{tabBtn('dashboard', '🏠 Dashboard')}{tabBtn('soal', '📝 Buat & Kelola Soal')}{tabBtn('user', '👥 Kelola User')}{tabBtn('pantau', '📊 Pantau Peserta')}</div>
      <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 20px 40px' }}>
        {tab === 'dashboard' && <div><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}><div style={card}><div style={{ fontSize: 28, fontWeight: 800 }}>{countUser}</div><div>Total User</div></div><div style={card}><div style={{ fontSize: 28, fontWeight: 800 }}>{countSoal}</div><div>Total Soal</div></div><div style={card}><div style={{ fontSize: 16, fontWeight: 800 }}>Token Aktif</div><div>DESA-G1-2026</div></div></div><div style={{ ...card, marginTop: 14 }}><h3>Selamat datang, Admin!</h3><p style={{ fontSize: 13, color: '#64748b' }}>Pakai menu di atas: <b>Buat Soal</b> untuk tambah soal, <b>Kelola User</b> untuk tambah peserta/panitia, <b>Pantau Peserta</b> untuk liat siapa yang sudah ujian + nilainya.</p></div></div>}
        {tab === 'soal' && <KelolaSoal bisaEdit={true} />}
        {tab === 'user' && <KelolaUser bisaEdit={true} />}
        {tab === 'pantau' && <PantauPeserta />}
      </div>
    </div>
  )
}

// ================= PANITIA =================
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('pantau')
  const tabBtn = (key, label) => <button onClick={() => setTab(key)} style={{ padding: '10px 16px', borderRadius: 10, border: 0, background: tab === key ? '#f59e0b' : '#fff', color: tab === key ? '#fff' : '#333', fontWeight: 700, cursor: 'pointer' }}>{label}</button>
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#f59e0b', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between' }}><b>📋 PANITIA - CAT DESA</b><div style={{ display: 'flex', gap: 10 }}><span>👤 {user?.nama}</span><button onClick={doLogout} style={{ background: '#fff', color: '#f59e0b', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700 }}>Keluar</button></div></div>
      <div style={{ maxWidth: 1050, margin: '16px auto', padding: '0 20px', display: 'flex', gap: 8 }}>{tabBtn('pantau', '📊 Pantau Peserta')}{tabBtn('soal', '👀 Lihat Soal (Tanpa Edit)')}</div>
      <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 20px 40px' }}>
        {tab === 'pantau' && <PantauPeserta />}
        {tab === 'soal' && <KelolaSoal bisaEdit={false} />}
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