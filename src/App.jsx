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
const card = { background: '#fff', padding: 20, borderRadius: 16, boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }
const input = { width: '100%', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, margin: '4px 0 10px', boxSizing: 'border-box', fontSize: 14 }
const btnPrimary = { padding: '11px 16px', background: '#4f46e5', color: '#fff', border: 0, borderRadius: 12, fontWeight: 700, cursor: 'pointer' }
const btnDanger = { padding: '8px 12px', background: '#fee2e2', color: '#dc2626', border: 0, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }
const btnGreen = { padding: '11px 16px', background: '#16a34a', color: '#fff', border: 0, borderRadius: 12, fontWeight: 700, cursor: 'pointer' }

// ================= LAYOUT: SIDEBAR LAPTOP + BOTTOM NAV HP =================
function Layout({ title, color, menus, children, user }) {
  const nav = useNavigate()
  const loc = useLocation()
  const isActive = (path) => loc.pathname === path
  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex' }}>
      {/* SIDEBAR - HANYA LAPTOP */}
      <aside className="sidebar-desktop" style={{ width: 260, minWidth: 260, background: '#111827', color: '#fff', padding: '20px 16px', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 20px', borderBottom: '1px solid #374151' }}>
          <div style={{ width: 40, height: 40, background: color, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>C</div>
          <div><div style={{ fontWeight: 800 }}>CAT DESA</div><div style={{ fontSize: 11, color: '#9ca3af' }}>{title}</div></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 20 }}>
          {menus.map((m) => (
            <button key={m.path} onClick={() => nav(m.path)} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: isActive(m.path) ? color : 'transparent', color: '#fff', fontWeight: isActive(m.path) ? 800 : 500, cursor: 'pointer', fontSize: 14 }}>{m.icon} {m.label}</button>
          ))}
        </div>
        <div style={{ marginTop: 'auto', background: '#1f2937', padding: 14, borderRadius: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>👤 {user?.nama}</div>
          <div style={{ fontSize: 11, color: '#9ca3af' }}>{user?.username} • {user?.role}</div>
          <button onClick={doLogout} style={{ width: '100%', marginTop: 10, padding: 10, background: '#ef4444', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Keluar</button>
        </div>
      </aside>

      {/* KONTEN */}
      <div style={{ flex: 1, minWidth: 0, paddingBottom: 100 }}>
        {/* HEADER HP - MUNCUL DI HP AJA */}
        <div className="header-mobile" style={{ background: '#fff', padding: '12px 18px', display: 'none', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 34, height: 34, background: color, color: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>C</div><b>CAT DESA</b><span style={{ fontSize: 10, background: '#eef2ff', padding: '3px 8px', borderRadius: 20 }}>{title}</span></div>
          <button onClick={doLogout} style={btnDanger}>Keluar</button>
        </div>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '20px 20px 0' }}>{children}</div>
      </div>

      {/* NAVIGASI BAWAH MELAYANG - HANYA HP */}
      <nav className="bottom-nav" style={{ display: 'none', position: 'fixed', bottom: 16, left: 16, right: 16, background: '#111827', borderRadius: 22, padding: '8px', zIndex: 30, boxShadow: '0 10px 30px rgba(0,0,0,0.3)', justifyContent: 'space-around' }}>
        {menus.map((m) => (
          <button key={m.path} onClick={() => nav(m.path)} style={{ flex: 1, background: isActive(m.path) ? color : 'transparent', color: '#fff', border: 0, borderRadius: 16, padding: '12px 4px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: 20 }}>{m.icon}</span><span style={{ fontSize: 10, fontWeight: isActive(m.path) ? 800 : 500 }}>{m.label}</span>
          </button>
        ))}
      </nav>

      <style>{`
        @media (max-width: 768px){
          .sidebar-desktop{ display: none !important; }
          .header-mobile{ display: flex !important; }
          .bottom-nav{ display: flex !important; }
        }
      `}</style>
    </div>
  )
}

// ================= KELOLA TOKEN - ADMIN ONLY =================
function KelolaToken() {
  const [list, setList] = useState([]); const [kode, setKode] = useState(''); const [gelombang, setGelombang] = useState('')
  const load = () => supabase.from('tokens').select('*').order('id', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const buat = async (e) => {
    e.preventDefault()
    if (!kode.trim()) return alert('Kode token harus diisi!')
    const { error } = await supabase.from('tokens').insert([{ kode: kode.trim().toUpperCase(), nama_gelombang: gelombang || 'Gelombang', aktif: true }])
    if (error) return alert('Gagal: ' + error.message)
    alert('Token dibuat! Sekarang bagikan token ini ke peserta secara lisan / WA, JANGAN tampilkan di dashboard peserta.'); setKode(''); setGelombang(''); load()
  }
  const toggle = async (t) => { await supabase.from('tokens').update({ aktif: !t.aktif }).eq('id', t.id); load() }
  const hapus = async (id) => { if (!confirm('Hapus token ini?')) return; await supabase.from('tokens').delete().eq('id', id); load() }
  return (
    <div>
      <h3>🔑 Kelola Token Ujian</h3>
      <p style={{ fontSize: 13, color: '#64748b' }}>Token dibuat admin di sini. Token <b>TIDAK ditampilkan</b> di dashboard peserta. Admin yang bacakan / kirim token lewat WA saat ujian mau dimulai, biar semua peserta serempak.</p>
      <form onSubmit={buat} style={{ ...card, display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end' }}>
        <div><label style={{ fontSize: 12, fontWeight: 700 }}>KODE TOKEN BARU</label><input value={kode} onChange={(e) => setKode(e.target.value)} style={input} placeholder="Contoh: DESA-G2-2026" /></div>
        <div><label style={{ fontSize: 12, fontWeight: 700 }}>NAMA GELOMBANG</label><input value={gelombang} onChange={(e) => setGelombang(e.target.value)} style={input} placeholder="Gelombang 2 - Sesi Pagi" /></div>
        <button style={btnPrimary}>+ Buat Token</button>
      </form>
      <div style={{ ...card, marginTop: 14 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}><th style={{ padding: 8 }}>Kode Token</th><th>Gelombang</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>{list.map((t) => <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 8 }}><b style={{ letterSpacing: 1 }}>{t.kode}</b></td><td>{t.nama_gelombang}</td><td>{t.aktif ? '🟢 Aktif - Bisa Dipakai' : '🔴 Nonaktif'}</td><td><button onClick={() => toggle(t)} style={{ ...btnPrimary, padding: '6px 10px', marginRight: 6 }}>{t.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button onClick={() => hapus(t.id)} style={btnDanger}>Hapus</button></td></tr>)}
            {list.length === 0 && <tr><td colSpan="4" style={{ padding: 12 }}>Belum ada token</td></tr>}</tbody></table>
        <p style={{ fontSize: 12, color: '#dc2626', marginTop: 10 }}>⚠️ Token di sini HANYA dilihat admin & panitia. Jangan screenshot halaman ini ke peserta.</p>
      </div>
    </div>
  )
}

function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [form, setForm] = useState({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const simpan = async (e) => { e.preventDefault(); if (!form.pertanyaan || !form.pilihan_a || !form.pilihan_b) return alert('Lengkapi!'); const { error } = await supabase.from('soal').insert([form]); if (error) return alert(error.message); alert('Soal ditambah!'); setForm({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' }); setShowForm(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus soal?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  return (
    <div><div style={{ display: 'flex', justifyContent: 'space-between' }}><h3>📝 Kelola Soal ({list.length})</h3>{bisaEdit && <button onClick={() => setShowForm(!showForm)} style={btnPrimary}>{showForm ? 'Tutup' : '+ Buat Soal'}</button>}</div>
      {bisaEdit && showForm && <form onSubmit={simpan} style={{ ...card, marginTop: 12 }}><label style={{ fontSize: 12, fontWeight: 700 }}>PERTANYAAN</label><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 70 }} />{['a', 'b', 'c', 'd', 'e'].map((k) => <div key={k}><label style={{ fontSize: 12, fontWeight: 700 }}>PILIHAN {k.toUpperCase()}</label><input value={form['pilihan_' + k]} onChange={(e) => setForm({ ...form, ['pilihan_' + k]: e.target.value })} style={input} /></div>)}<label style={{ fontSize: 12, fontWeight: 700 }}>KUNCI</label><select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option></select><button style={btnGreen}>💾 Simpan</button></form>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>{list.map((s, i) => <div key={s.id} style={card}><div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Soal {i + 1}</b><span>Kunci: {s.kunci_jawaban}</span></div><p>{s.pertanyaan || s.soal}</p><div style={{ fontSize: 13, color: '#475569' }}>A. {s.pilihan_a} | B. {s.pilihan_b} | C. {s.pilihan_c} | D. {s.pilihan_d} {s.pilihan_e && '| E. ' + s.pilihan_e}</div>{bisaEdit && <button onClick={() => hapus(s.id)} style={{ ...btnDanger, marginTop: 10 }}>🗑 Hapus</button>}</div>)}</div>
    </div>
  )
}

function KelolaUser() {
  const [list, setList] = useState([]); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); const { error } = await supabase.from('users').insert([form]); if (error) return alert(error.message); alert('User ditambah!'); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus user?')) return; await supabase.from('users').delete().eq('id', id); load() }
  return (
    <div><h3>👥 Kelola User ({list.length})</h3>
      <form onSubmit={tambah} style={{ ...card, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} placeholder="Nama" /><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} placeholder="Username / NIK" /><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} placeholder="Password" /><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select><button style={{ ...btnPrimary, gridColumn: 'span 2' }}>+ Tambah User</button></form>
      <div style={{ ...card, marginTop: 14 }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left' }}><th style={{ padding: 8 }}>Nama</th><th>Username</th><th>Role</th><th>Aksi</th></tr></thead><tbody>{list.map((p) => <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: 8 }}>{p.nama}</td><td>{p.username}</td><td>{p.role}</td><td><button onClick={() => hapus(p.id)} style={btnDanger}>Hapus</button></td></tr>)}</tbody></table></div>
    </div>
  )
}

function PantauPeserta() {
  const [hasil, setHasil] = useState([]); const [peserta, setPeserta] = useState([])
  useEffect(() => { supabase.from('users').select('*').eq('role', 'peserta').then(({ data }) => setPeserta(data || [])); supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])) }, [])
  const sudah = new Set(hasil.map((h) => h.username))
  return (
    <div><h3>📊 Pantau Peserta</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}><div style={card}><div style={{ fontSize: 26, fontWeight: 800 }}>{peserta.length}</div>Total Peserta</div><div style={card}><div style={{ fontSize: 26, fontWeight: 800, color: '#16a34a' }}>{sudah.size}</div>Sudah Ujian</div><div style={card}><div style={{ fontSize: 26, fontWeight: 800, color: '#dc2626' }}>{peserta.length - sudah.size}</div>Belum Ujian</div></div>
      <div style={{ ...card, marginTop: 14 }}><h4>Hasil Ujian</h4><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ textAlign: 'left' }}><th style={{ padding: 8 }}>Nama</th><th>Nilai</th><th>Status</th></tr></thead><tbody>{hasil.map((h) => <tr key={h.id}><td style={{ padding: 8 }}>{h.nama}</td><td><b>{h.nilai}</b></td><td>{h.nilai >= 70 ? '✅ Lulus' : '❌ Belum'}</td></tr>)}{hasil.length === 0 && <tr><td colSpan="3">Belum ada yang ujian</td></tr>}</tbody></table></div>
    </div>
  )
}

// ================= PESERTA - TOKEN DARI ADMIN, TIDAK DITAMPILKAN =================
function Dashboard() {
  const user = getUser(); const nav = useNavigate(); const [nik, setNik] = useState(user?.username || ''); const [token, setToken] = useState(''); const [loading, setLoading] = useState(false)
  if (!user) return <Navigate to="/" replace />
  const masukUjian = async (e) => {
    e.preventDefault(); setLoading(true)
    if (!nik || !token) { alert('NIK dan Token harus diisi!'); setLoading(false); return }
    // CEK TOKEN KE SUPABASE - HARUS YANG DIBUAT ADMIN & MASIH AKTIF
    const { data, error } = await supabase.from('tokens').select('*').eq('kode', token.trim().toUpperCase()).eq('aktif', true).maybeSingle()
    if (error || !data) { alert('Token salah atau sudah tidak aktif! Minta token terbaru ke panitia / admin.'); setLoading(false); return }
    localStorage.setItem('cat_nik', nik); localStorage.setItem('cat_token', token.trim().toUpperCase()); nav('/ujian'); setLoading(false)
  }
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Beranda' }, { path: '/ujian', icon: '📝', label: 'Ujian' }]
  return (
    <Layout title="PESERTA" color="#4f46e5" menus={menus} user={user}>
      <h2 style={{ margin: 0 }}>Halo, {user.nama} 👋</h2><p style={{ color: '#64748b' }}>Silakan tunggu instruksi panitia. Jangan minta token sebelum ujian dimulai.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <form onSubmit={masukUjian} style={card}><h3 style={{ marginTop: 0 }}>Masuk Ujian</h3><p style={{ fontSize: 13, color: '#64748b' }}>Token diberikan panitia saat ujian dimulai, biar serempak.</p><label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label><input value={nik} onChange={(e) => setNik(e.target.value)} style={input} /><label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN GELOMBANG (DARI PANITIA)</label><input value={token} onChange={(e) => setToken(e.target.value)} style={{ ...input, textTransform: 'uppercase', letterSpacing: 1 }} placeholder="Ketik token dari panitia..." /><button disabled={loading} style={{ ...btnPrimary, width: '100%' }}>{loading ? 'Memeriksa Token...' : 'Masuk Ujian →'}</button></form>
        <div style={card}><h3 style={{ marginTop: 0 }}>Tata Tertib</h3><ul style={{ fontSize: 13, lineHeight: 1.8 }}><li>100 Soal, 120 Menit</li><li>Token hanya dibagikan saat ujian dimulai</li><li>Dilarang buka tab lain</li><li>Kerjakan mandiri</li></ul></div>
      </div>
    </Layout>
  )
}

function Ujian() {
  const nav = useNavigate(); const user = getUser()
  const [soal, setSoal] = useState([]); const [loading, setLoading] = useState(true); const [current, setCurrent] = useState(0); const [jawaban, setJawaban] = useState({}); const [sisaDetik, setSisaDetik] = useState(120 * 60); const [selesai, setSelesai] = useState(false); const [nilai, setNilai] = useState(0)
  useEffect(() => { if (!user) { nav('/'); return } supabase.from('soal').select('*').order('id').limit(100).then(({ data }) => { setSoal(data || []); setLoading(false) }) }, [])
  useEffect(() => { if (loading || selesai) return; if (sisaDetik <= 0) { handleSelesai(); return } const t = setTimeout(() => setSisaDetik(sisaDetik - 1), 1000); return () => clearTimeout(t) }, [sisaDetik, loading, selesai])
  const handleSelesai = async () => { let benar = 0; soal.forEach((s) => { const kunci = s.kunci_jawaban || s.kunci || s.jawaban_benar; if (jawaban[s.id] === kunci) benar++ }); const n = Math.round((benar / soal.length) * 100); setNilai(n); setSelesai(true); await supabase.from('hasil_ujian').insert([{ username: user.username, nama: user.nama, nilai: n, benar, total_soal: soal.length }]).then(() => {}) }
  if (!user) return null
  if (loading) return <div style={{ padding: 40 }}>Memuat soal...</div>
  if (selesai) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai: {nilai}</h1><button onClick={doLogout} style={btnDanger}>Keluar</button></div>
  const s = soal[current]; const menit = Math.floor(sisaDetik / 60); const detik = sisaDetik % 60
  const opsi = [{ key: 'A', text: s.pilihan_a }, { key: 'B', text: s.pilihan_b }, { key: 'C', text: s.pilihan_c }, { key: 'D', text: s.pilihan_d }, { key: 'E', text: s.pilihan_e }].filter(o => o.text)
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Beranda' }, { path: '/ujian', icon: '📝', label: 'Ujian' }]
  return (
    <Layout title="PESERTA" color="#4f46e5" menus={menus} user={user}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b>Soal {current + 1} dari {soal.length} • Dijawab {Object.keys(jawaban).length}</b><span style={{ background: '#fee2e2', padding: '8px 14px', borderRadius: 20, fontWeight: 800 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span></div>
      <div style={card}><h3 style={{ lineHeight: 1.6 }}>{s.pertanyaan || s.soal}</h3>{opsi.map((o) => <label key={o.key} style={{ display: 'block', border: jawaban[s.id] === o.key ? '2px solid #4f46e5' : '1px solid #ddd', padding: 12, borderRadius: 12, marginTop: 10, cursor: 'pointer' }}><input type="radio" checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}</label>)}<div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}><button disabled={current === 0} onClick={() => setCurrent(current - 1)}>← Sebelumnya</button>{current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={btnPrimary}>Berikutnya →</button> : <button onClick={handleSelesai} style={btnGreen}>Selesai ✓</button>}</div></div>
    </Layout>
  )
}

// ================= ADMIN =================
function Admin() {
  const user = getUser(); const [tab, setTab] = useState('dashboard')
  const menus = [{ path: '/admin', icon: '🏠', label: 'Dashboard' }, { path: '/admin-soal', icon: '📝', label: 'Soal' }, { path: '/admin-user', icon: '👥', label: 'User' }, { path: '/admin-token', icon: '🔑', label: 'Token' }, { path: '/admin-pantau', icon: '📊', label: 'Pantau' }]
  // Kita pakai tab di dalam /admin biar sidebar tetap 1 halaman, tapi bottom nav tetap jalan
  const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/admin-soal') setTab('soal'); else if (loc.pathname === '/admin-user') setTab('user'); else if (loc.pathname === '/admin-token') setTab('token'); else if (loc.pathname === '/admin-pantau') setTab('pantau'); else setTab('dashboard') }, [loc.pathname])
  return (
    <Layout title="ADMIN" color="#111827" menus={menus} user={user}>
      {tab === 'dashboard' && <div><h2 style={{ marginTop: 0 }}>Dashboard Admin ⚙️</h2><p style={{ color: '#64748b' }}>Kelola semua dari sidebar: Soal, User, Token, Pantau Peserta.</p><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}><div style={card}><h3>🔑 Token Ujian</h3><p style={{ fontSize: 13 }}>Buat token baru di menu Token. Token tidak ditampilkan ke peserta, hanya admin & panitia yang tau.</p></div><div style={card}><h3>📝 Soal</h3><p style={{ fontSize: 13 }}>Tambah / hapus soal di menu Soal.</p></div></div></div>}
      {tab === 'soal' && <KelolaSoal bisaEdit={true} />}
      {tab === 'user' && <KelolaUser />}
      {tab === 'token' && <KelolaToken />}
      {tab === 'pantau' && <PantauPeserta />}
    </Layout>
  )
}

// ================= PANITIA =================
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('pantau')
  const menus = [{ path: '/panitia', icon: '📊', label: 'Pantau' }, { path: '/panitia-token', icon: '🔑', label: 'Token' }, { path: '/panitia-soal', icon: '📝', label: 'Soal' }]
  const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/panitia-token') setTab('token'); else if (loc.pathname === '/panitia-soal') setTab('soal'); else setTab('pantau') }, [loc.pathname])
  return (
    <Layout title="PANITIA" color="#f59e0b" menus={menus} user={user}>
      {tab === 'pantau' && <PantauPeserta />}
      {tab === 'token' && <KelolaToken />}
      {tab === 'soal' && <KelolaSoal bisaEdit={false} />}
    </Layout>
  )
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