import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@supabase/supabase-js'
import LandingLogin from './pages/LandingLogin'
import LandingPage from './pages/LandingPage'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
function doLogout() { localStorage.clear(); sessionStorage.clear(); window.location.replace('/?logout=' + Date.now()) }
function getUser() { try { return JSON.parse(localStorage.getItem('cat_user') || 'null') } catch { return null } }
function RequireRole({ role, children }) {
  const user = getUser()
  if (!user) return <Navigate to="/login" replace />
  const r = (user.role || 'peserta').toLowerCase()
  if (r !== role) {
    if (r === 'admin') return <Navigate to="/admin" replace />
    if (r === 'panitia') return <Navigate to="/panitia" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}
function getDeviceId() {
  let id = localStorage.getItem('cat_device_id')
  if (!id) {
    const fp = [navigator.userAgent || '', screen.width + 'x' + screen.height, navigator.language || '', new Date().getTimezoneOffset()].join('|')
    let h = 0; for (let i = 0; i < fp.length; i++) { h = ((h << 5) - h + fp.charCodeAt(i)) | 0 }
    id = 'DEV-' + Math.abs(h).toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase()
    localStorage.setItem('cat_device_id', id)
  }
  return id
}
function buatKodeToken(nama) {
  const bersih = (nama || 'PESERTA').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) || 'PESERTA'
  const acak = Math.random().toString(36).slice(2, 6).toUpperCase()
  return bersih + '-' + acak
}
const input = { width: '100%', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, margin: '4px 0 0', boxSizing: 'border-box', fontSize: 14, background: '#f8fafc' }
const label = { fontSize: 11, fontWeight: 800, color: '#475569', letterSpacing: 0.5 }
const cardWhite = { background: '#fff', padding: 18, borderRadius: 20, boxShadow: '0 4px 20px rgba(15,23,42,0.05)' }
const selectFilter = { padding: '10px 12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontSize: 13, minWidth: 130 }
const normSoal = (s) => ({ ...s, pertanyaan: s.pertanyaan || s.soal || '', kategori: s.kategori || 'Umum', opsi_a: s.opsi_a || s.pilihan_a || s.a || '', opsi_b: s.opsi_b || s.pilihan_b || s.b || '', opsi_c: s.opsi_c || s.pilihan_c || s.c || '', opsi_d: s.opsi_d || s.pilihan_d || s.d || '', opsi_e: s.opsi_e || s.pilihan_e || s.e || '', kunci_jawaban: s.kunci_jawaban || s.kunci || s.jawaban_benar || 'A' })

function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
      <button disabled={page === 1} onClick={() => onPage(page - 1)} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer' }}>← Prev</button>
      <span style={{ fontSize: 13 }}>Halaman <b>{page}</b> dari <b>{totalPages}</b></span>
      <button disabled={page === totalPages} onClick={() => onPage(page + 1)} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer' }}>Next →</button>
    </div>
  )
}
function downloadCSV(filename, rows) {
  if (!rows.length) return alert('Tidak ada data untuk diexport!')
  const header = Object.keys(rows[0]).join(',')
  const body = rows.map((r) => Object.values(r).map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([header + '\n' + body], { type: 'text/csv' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click()
}
async function getGelombangAktif() {
  const { data } = await supabase.from('gelombang').select('*').order('id', { ascending: false }).limit(1).maybeSingle()
  return data
}
function isGelombangBuka(g) {
  if (!g) return false
  if (g.status === 'berjalan') return true
  if (g.status === 'selesai') return false
  if (g.jadwal_mulai && g.jadwal_selesai) {
    const now = new Date(); const mulai = new Date(g.jadwal_mulai); const selesai = new Date(g.jadwal_selesai)
    return now >= mulai && now <= selesai
  }
  return false
}
// ===== RANKING PER LOWONGAN + DESA, SERI = PERINGKAT SAMA, TANPA PASSING GRADE =====
function rankingPerGrup(list) {
  const groups = {}
  list.forEach((h) => {
    const key = (h.lowongan || 'Tanpa Lowongan') + ' || ' + (h.desa || 'Tanpa Desa')
    if (!groups[key]) groups[key] = []
    groups[key].push(h)
  })
  Object.keys(groups).forEach((key) => {
    const arr = groups[key].sort((a, b) => b.nilai - a.nilai)
    let rank = 0; let nilaiSebelumnya = null
    arr.forEach((h, idx) => {
      if (h.nilai !== nilaiSebelumnya) { rank = idx + 1; nilaiSebelumnya = h.nilai }
      h._rankGrup = rank; h._totalGrup = arr.length; h._keyGrup = key; h._isPemenang = rank === 1
    })
  })
  return groups
}

function LayoutDark({ menus, children, user, activePath, title, subtitle, hideNav }) {
  const nav = useNavigate(); const loc = useLocation()
  const isActive = (p) => loc.pathname === p || activePath === p
  const klikMenu = (path) => {
    if (loc.pathname === '/ujian' && path !== '/ujian') {
      if (!confirm('Kamu lagi ujian. Yakin mau keluar?\nJawabanmu sudah tersimpan otomatis, timer tetap jalan. Kamu bisa lanjut lagi.')) return
    }
    nav(path)
  }
  return (
    <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex' }}>
      <aside className="sidebar-desktop" style={{ width: 240, minWidth: 240, background: 'linear-gradient(180deg,#0f172a,#1e1b4b,#312e81)', color: '#fff', padding: '18px 14px', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 18px' }}>
          <div style={{ width: 42, height: 42, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🎓</div>
          <div><div style={{ fontWeight: 900, fontSize: 14, lineHeight: 1.1 }}>{title}</div><div style={{ fontSize: 10, color: '#94a3b8', marginTop: 3 }}>{subtitle}</div></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {menus.map((m) => <button key={m.path + m.label} onClick={() => klikMenu(m.path)} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: isActive(m.path) ? '#2563eb' : 'transparent', color: '#fff', fontWeight: isActive(m.path) ? 700 : 500, cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10 }}>{m.icon} {m.label}</button>)}
          <button onClick={() => { if (loc.pathname === '/ujian') { if (!confirm('Kamu lagi ujian. Yakin mau logout? Timer tetap jalan, jawaban tersimpan.')) return } doLogout() }} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: 'transparent', color: '#fca5a5', cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10 }}>🚪 Logout</button>
        </div>
        <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.08)', padding: 14, borderRadius: 16 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><div style={{ width: 40, height: 40, background: '#f59e0b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👤</div><div><div style={{ fontSize: 13, fontWeight: 700 }}>{user?.nama}</div><div style={{ fontSize: 10, color: '#94a3b8' }}>{user?.role} • {user?.username}</div></div></div>
        </div>
      </aside>
      <div style={{ flex: 1, minWidth: 0, paddingBottom: hideNav ? 20 : 100 }}>
        <div className="header-mobile" style={{ background: '#fff', padding: '12px 16px', display: 'none', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontSize: 22 }}>🎓</span><b style={{ fontSize: 13 }}>{title}</b></div><button onClick={() => { if (loc.pathname === '/ujian') { if (!confirm('Lagi ujian, yakin keluar? Timer tetap jalan.')) return } doLogout() }} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Keluar</button></div>
        <div style={{ maxWidth: 1250, margin: '0 auto', padding: '16px 16px 0' }}>{children}</div>
      </div>
      {!hideNav && <nav className="bottom-nav" style={{ display: 'none', position: 'fixed', bottom: 12, left: 12, right: 12, background: '#0f172a', borderRadius: 24, padding: '8px', zIndex: 30, justifyContent: 'space-around', gap: 4 }}>
        {menus.slice(0, 5).map((m) => <button key={m.path + m.label} onClick={() => klikMenu(m.path)} style={{ flex: 1, minWidth: 0, background: isActive(m.path) ? '#2563eb' : 'rgba(255,255,255,0.08)', color: '#fff', border: 0, borderRadius: 18, padding: '10px 2px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}><span style={{ fontSize: 22 }}>{m.icon}</span><span style={{ fontSize: 10, fontWeight: isActive(m.path) ? 800 : 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>{m.label}</span>{isActive(m.path) && <span style={{ width: 18, height: 3, background: '#fff', borderRadius: 10 }} />}</button>)}
      </nav>}
      <style>{`@media (max-width: 768px){ .sidebar-desktop{ display:none !important } .header-mobile{ display:flex !important } .bottom-nav{ display:flex !important } .grid-5, .grid-4, .grid-3, .grid-2, .grid-ujian{ grid-template-columns: 1fr !important } .grid-form{ grid-template-columns: 1fr !important } }`}</style>
    </div>
  )
}

function AdminDashboard() {
  const [users, setUsers] = useState([]); const [hasil, setHasil] = useState([]); const [soal, setSoal] = useState([]); const [pendaftar, setPendaftar] = useState([]); const [tokens, setTokens] = useState([]); const [gel, setGel] = useState(null)
  useEffect(() => {
    supabase.from('users').select('*').then(({ data }) => setUsers(data || []))
    supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('soal').select('*').then(({ data }) => setSoal((data || []).map(normSoal)))
    supabase.from('pendaftaran_peserta').select('*').order('created_at', { ascending: false }).then(({ data }) => setPendaftar(data || []))
    supabase.from('tokens').select('*').then(({ data }) => setTokens(data || []))
    getGelombangAktif().then(setGel)
  }, [])
  const pesertaUser = users.filter((u) => (u.role || 'peserta') === 'peserta')
  const totalPeserta = Math.max(pesertaUser.length, pendaftar.length)
  const sudahUjian = hasil.length
  const belumUjian = Math.max(0, totalPeserta - sudahUjian)
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const nilaiTertinggi = hasil.length ? Math.max(...hasil.map((h) => h.nilai)) : 0
  const lagiUjian = Math.max(0, tokens.filter((t) => t.device_id && !t.dipakai).length)
  const pendaftarByNik = useMemo(() => { const m = {}; pendaftar.forEach((p) => m[p.nik] = p); return m }, [pendaftar])
  const gabungHasil = useMemo(() => hasil.map((h) => ({ ...h, ...(pendaftarByNik[h.username] || {}) })), [hasil, pendaftarByNik])
  const groupsHasil = useMemo(() => rankingPerGrup([...gabungHasil]), [gabungHasil])
  const pemenangList = useMemo(() => {
    const arr = []
    Object.values(groupsHasil).forEach((g) => g.filter((x) => x._rankGrup === 1).forEach((x) => arr.push(x)))
    return arr.sort((a, b) => b.nilai - a.nilai).slice(0, 5)
  }, [groupsHasil])
  return (
    <div>
      <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>OVERVIEW <span style={{ fontSize: 11, fontWeight: 500, color: '#64748b' }}>• Token Per Peserta • 1 Device • Ranking Per Grup</span></h2><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 0' }}>Pendaftar: <b>{pendaftar.length}</b> • Soal: <b>{soal.length}</b> • Gelombang: <b>{gel?.nama || '—'} • {gel?.status || '—'}</b> • {gel?.status === 'berjalan' ? '🟢 UJIAN BERJALAN' : gel?.status === 'selesai' ? '⚫ SELESAI' : '🟡 BELUM MULAI'} • Grup (Desa+Lowongan): <b>{Object.keys(groupsHasil).length}</b></p></div>
      <div className="grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 14 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 20 }}><span style={{ fontSize: 11 }}>TOTAL PENDAFTAR</span><div style={{ fontSize: 28, fontWeight: 900 }}>{pendaftar.length}</div><div style={{ fontSize: 11 }}>Bisa 1000+ orang</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 20 }}><span style={{ fontSize: 11 }}>LAGI UJIAN</span><div style={{ fontSize: 28, fontWeight: 900 }}>{lagiUjian}</div><div style={{ fontSize: 11 }}>Device sudah terkunci</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 20 }}><span style={{ fontSize: 11 }}>SUDAH SELESAI</span><div style={{ fontSize: 28, fontWeight: 900 }}>{sudahUjian}</div><div style={{ fontSize: 11 }}>Belum: {belumUjian} orang</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 20 }}><span style={{ fontSize: 11 }}>🏆 NILAI TERTINGGI</span><div style={{ fontSize: 28, fontWeight: 900 }}>{nilaiTertinggi}</div><div style={{ fontSize: 11 }}>{pemenangList[0]?.nama || 'Belum ada'}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 20 }}><span style={{ fontSize: 11 }}>RATA-RATA NILAI</span><div style={{ fontSize: 28, fontWeight: 900 }}>{avg}</div><div style={{ fontSize: 11 }}>Dari {hasil.length} ujian</div></div>
      </div>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 320px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>🏆 PEMENANG PER GRUP (Lowongan + Desa)</b>{pemenangList.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada hasil ujian.</p> : pemenangList.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span><b>🏆 {h.nama}</b><br /><span style={{ fontSize: 11, color: '#64748b' }}>{h.lowongan} • Desa {h.desa} • #{h._rankGrup} dari {h._totalGrup} • {h.benar}/{h.total_soal} benar</span></span><b style={{ fontSize: 18, color: '#f59e0b' }}>{h.nilai}</b></div>)}</div>
        <div style={cardWhite}><b>PENDAFTAR TERBARU</b>{pendaftar.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada pendaftar.</p> : pendaftar.slice(0, 5).map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span><b>{p.nama}</b><br /><span style={{ fontSize: 11, color: '#64748b' }}>{p.lowongan} • {p.desa}, {p.kecamatan}</span></span><span style={{ fontSize: 11, background: '#eef2ff', padding: '4px 8px', borderRadius: 20 }}>{p.pendidikan_terakhir}</span></div>)}</div>
        <div style={cardWhite}><b>🎯 GELOMBANG AKTIF</b><div style={{ background: 'linear-gradient(135deg,#fef3c7,#dbeafe)', padding: 12, borderRadius: 14, marginTop: 10, fontSize: 12 }}><div style={{ fontSize: 14, fontWeight: 900 }}>{gel?.nama || '—'}</div><div style={{ fontSize: 11, color: '#64748b' }}>{gel?.jadwal_mulai ? new Date(gel.jadwal_mulai).toLocaleString('id-ID') : 'Jadwal belum diatur'} → {gel?.jadwal_selesai ? new Date(gel.jadwal_selesai).toLocaleString('id-ID') : '—'}</div><div style={{ fontSize: 11, marginTop: 6 }}>Status: <b>{gel?.status || '—'}</b> • {isGelombangBuka(gel) ? '🟢 BISA MASUK' : '🔴 BELUM BISA MASUK'}</div></div><p style={{ fontSize: 12, color: '#64748b', marginTop: 10 }}>Ranking bukan global. Tiap Desa + Lowongan punya juara 1 sendiri. Nilai sama = SERI.</p></div>
      </div>
    </div>
  )
}

function FilterBar({ filters, setFilters, data, onReset }) {
  const uniq = (key) => [...new Set(data.map((d) => d[key]).filter(Boolean))].sort()
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
      <select value={filters.provinsi} onChange={(e) => setFilters({ ...filters, provinsi: e.target.value })} style={selectFilter}><option value="">Semua Provinsi</option>{uniq('provinsi').map((v) => <option key={v} value={v}>{v}</option>)}</select>
      <select value={filters.kabupaten} onChange={(e) => setFilters({ ...filters, kabupaten: e.target.value })} style={selectFilter}><option value="">Semua Kabupaten</option>{uniq('kabupaten').map((v) => <option key={v} value={v}>{v}</option>)}</select>
      <select value={filters.kecamatan} onChange={(e) => setFilters({ ...filters, kecamatan: e.target.value })} style={selectFilter}><option value="">Semua Kecamatan</option>{uniq('kecamatan').map((v) => <option key={v} value={v}>{v}</option>)}</select>
      <select value={filters.desa} onChange={(e) => setFilters({ ...filters, desa: e.target.value })} style={selectFilter}><option value="">Semua Desa</option>{uniq('desa').map((v) => <option key={v} value={v}>{v}</option>)}</select>
      <select value={filters.lowongan} onChange={(e) => setFilters({ ...filters, lowongan: e.target.value })} style={selectFilter}><option value="">Semua Lowongan</option>{uniq('lowongan').map((v) => <option key={v} value={v}>{v}</option>)}</select>
      <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })} style={{ ...selectFilter, fontWeight: 700 }}><option value="nilai_desc">Sort: Nilai Tertinggi ↓</option><option value="nilai_asc">Sort: Nilai Terendah ↑</option><option value="nama_asc">Sort: Nama A-Z</option><option value="baru">Sort: Terbaru</option></select>
      <button onClick={onReset} style={{ padding: '10px 14px', borderRadius: 12, border: 0, background: '#fee2e2', color: '#dc2626', fontWeight: 700, cursor: 'pointer' }}>Reset Filter</button>
    </div>
  )
}

function PendaftaranPeserta() {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [filters, setFilters] = useState({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'baru' })
  const [form, setForm] = useState({ lowongan: '', nama: '', nik: '', kk: '', tempat_lahir: '', tanggal_lahir: '', jenis_kelamin: 'Laki-laki', agama: 'Islam', status_perkawinan: 'Belum Menikah', pendidikan_terakhir: 'SMA/SMK', provinsi: 'Jawa Timur', kabupaten: 'Gresik', kecamatan: '', desa: '', dusun: '', alamat_lengkap: '', no_hp: '', email: '' })
  const load = () => supabase.from('pendaftaran_peserta').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const set = (k, v) => setForm({ ...form, [k]: v })
  const resetFilter = () => { setFilters({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'baru' }); setSearch(''); setPage(1) }
  const filtered = useMemo(() => {
    let d = list.filter((p) => (!filters.provinsi || p.provinsi === filters.provinsi) && (!filters.kabupaten || p.kabupaten === filters.kabupaten) && (!filters.kecamatan || p.kecamatan === filters.kecamatan) && (!filters.desa || p.desa === filters.desa) && (!filters.lowongan || p.lowongan === filters.lowongan) && ((p.nama || '').toLowerCase().includes(search.toLowerCase()) || (p.nik || '').includes(search) || (p.desa || '').toLowerCase().includes(search.toLowerCase())))
    if (filters.sort === 'nama_asc') d.sort((a, b) => (a.nama || '').localeCompare(b.nama || ''))
    return d
  }, [list, filters, search])
  const perPage = 10; const totalPages = Math.ceil(filtered.length / perPage); const paged = filtered.slice((page - 1) * perPage, page * perPage)
  const simpan = async (e) => { e.preventDefault(); if (!form.nama || !form.nik) return alert('Nama & NIK wajib!'); const { error } = await supabase.from('pendaftaran_peserta').insert([form]); if (error) return alert('Gagal: ' + error.message); alert('Pendaftar ditambah!'); setShowForm(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus pendaftar?')) return; await supabase.from('pendaftaran_peserta').delete().eq('id', id); load() }
  const buatAkun = async (p) => { const { error } = await supabase.from('users').insert([{ username: p.nik, password: p.nik.slice(-6), nama: p.nama, role: 'peserta' }]); if (error) return alert('Gagal: ' + error.message); alert(`Akun dibuat! Login: ${p.nik} / ${p.nik.slice(-6)}`) }
  const buatTokenSatu = async (p) => {
    const { data: cek } = await supabase.from('tokens').select('*').eq('username', p.nik).maybeSingle()
    if (cek) return alert(`Token ${p.nama} sudah ada: ${cek.kode}`)
    const kode = buatKodeToken(p.nama)
    const { error } = await supabase.from('tokens').insert([{ kode, nama_gelombang: 'Gelombang 1', aktif: true, username: p.nik, nama_peserta: p.nama, device_id: null, dipakai: false }])
    if (error) return alert(error.message)
    alert(`Token ${p.nama}: ${kode}\nSudah tampil di dashboard dia.`)
  }
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>📝 Pendaftaran Peserta</h2><p style={{ fontSize: 12, color: '#64748b' }}>Total: <b>{list.length}</b> • Menampilkan: <b>{filtered.length}</b> • Halaman {page}/{totalPages || 1}</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={() => downloadCSV('pendaftaran.csv', filtered)} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '11px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>⬇ Export CSV</button><button onClick={() => setShowForm(!showForm)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '11px 16px', borderRadius: 12, fontWeight: 800 }}>{showForm ? '✕ Tutup' : '+ Daftar Baru'}</button></div></div>
      {showForm && (
        <form onSubmit={simpan} style={{ ...cardWhite, marginTop: 14 }}>
          <h3 style={{ marginTop: 0 }}>Form Pendaftaran Peserta</h3>
          <div className="grid-form" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 14px' }}>
            <div><div style={label}>LOWONGAN *</div><select value={form.lowongan} onChange={(e) => set('lowongan', e.target.value)} style={input}><option value="">-- Pilih Lowongan --</option><option>Perangkat Desa - Kaur Keuangan</option><option>Perangkat Desa - Kaur Umum</option><option>Perangkat Desa - Kasi Pemerintahan</option><option>Perangkat Desa - Kasi Kesejahteraan</option><option>Perangkat Desa - Kasi Pelayanan</option><option>Staff Desa</option><option>Kepala Dusun</option></select></div>
            <div><div style={label}>NAMA LENGKAP *</div><input value={form.nama} onChange={(e) => set('nama', e.target.value)} style={input} placeholder="Sesuai KTP" /></div>
            <div><div style={label}>NIK *</div><input value={form.nik} onChange={(e) => set('nik', e.target.value)} style={input} placeholder="16 digit" maxLength={16} /></div>
            <div><div style={label}>NO. KK</div><input value={form.kk} onChange={(e) => set('kk', e.target.value)} style={input} placeholder="No KK" /></div>
            <div><div style={label}>NO HP / WA *</div><input value={form.no_hp} onChange={(e) => set('no_hp', e.target.value)} style={input} placeholder="08xxxxxxxxxx" /></div>
            <div><div style={label}>EMAIL</div><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} style={input} placeholder="nama@email.com" /></div>
            <div><div style={label}>TEMPAT LAHIR</div><input value={form.tempat_lahir} onChange={(e) => set('tempat_lahir', e.target.value)} style={input} /></div>
            <div><div style={label}>TANGGAL LAHIR</div><input type="date" value={form.tanggal_lahir} onChange={(e) => set('tanggal_lahir', e.target.value)} style={input} /></div>
            <div><div style={label}>JENIS KELAMIN</div><select value={form.jenis_kelamin} onChange={(e) => set('jenis_kelamin', e.target.value)} style={input}><option>Laki-laki</option><option>Perempuan</option></select></div>
            <div><div style={label}>AGAMA</div><select value={form.agama} onChange={(e) => set('agama', e.target.value)} style={input}><option>Islam</option><option>Kristen Protestan</option><option>Kristen Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option></select></div>
            <div><div style={label}>STATUS PERKAWINAN</div><select value={form.status_perkawinan} onChange={(e) => set('status_perkawinan', e.target.value)} style={input}><option>Belum Menikah</option><option>Menikah</option><option>Cerai Hidup</option><option>Cerai Mati</option></select></div>
            <div><div style={label}>PENDIDIKAN TERAKHIR</div><select value={form.pendidikan_terakhir} onChange={(e) => set('pendidikan_terakhir', e.target.value)} style={input}><option>SMA/SMK</option><option>D3</option><option>S1</option><option>S2</option><option>MA</option></select></div>
            <div><div style={label}>PROVINSI</div><input value={form.provinsi} onChange={(e) => set('provinsi', e.target.value)} style={input} /></div>
            <div><div style={label}>KABUPATEN</div><input value={form.kabupaten} onChange={(e) => set('kabupaten', e.target.value)} style={input} /></div>
            <div><div style={label}>KECAMATAN</div><input value={form.kecamatan} onChange={(e) => set('kecamatan', e.target.value)} style={input} /></div>
            <div><div style={label}>DESA</div><input value={form.desa} onChange={(e) => set('desa', e.target.value)} style={input} /></div>
            <div><div style={label}>DUSUN</div><input value={form.dusun} onChange={(e) => set('dusun', e.target.value)} style={input} /></div>
            <div><div style={label}>ALAMAT LENGKAP</div><textarea value={form.alamat_lengkap} onChange={(e) => set('alamat_lengkap', e.target.value)} style={{ ...input, minHeight: 60 }} placeholder="Jalan, RT/RW" /></div>
          </div>
          <button style={{ width: '100%', marginTop: 14, background: '#2563eb', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800 }}>💾 Simpan Pendaftaran</button>
        </form>
      )}
      <div style={{ ...cardWhite, marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><b>Daftar Pendaftar</b><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama / NIK / desa..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: 240 }} /></div>
        <FilterBar filters={filters} setFilters={(f) => { setFilters(f); setPage(1) }} data={list} onReset={resetFilter} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          {paged.map((p) => (
            <div key={p.id} style={{ background: '#f8fafc', border: '1px solid #eef2ff', padding: 16, borderRadius: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><div><b style={{ fontSize: 15 }}>{p.nama}</b> <span style={{ fontSize: 11, background: '#eef2ff', padding: '3px 8px', borderRadius: 20 }}>{p.lowongan || '—'}</span><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>NIK: {p.nik} • {p.jenis_kelamin} • {p.pendidikan_terakhir}</div><div style={{ fontSize: 12, color: '#64748b' }}>📱 {p.no_hp || '—'} • 📍 Desa {p.desa}, Kec. {p.kecamatan}</div></div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', flexWrap: 'wrap' }}><button onClick={() => buatAkun(p)} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>+ Buat Akun</button><button onClick={() => buatTokenSatu(p)} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🔑 Buat Token</button><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>
            </div>
          ))}
          {paged.length === 0 && <p style={{ fontSize: 13, color: '#64748b' }}>Tidak ada data sesuai filter.</p>}
        </div>
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
    </div>
  )
}

function KelolaUser() {
  const [list, setList] = useState([]); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); const { error } = await supabase.from('users').insert([form]); if (error) return alert(error.message); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus user?')) return; await supabase.from('users').delete().eq('id', id); load() }
  const filtered = list.filter((p) => (p.nama || '').toLowerCase().includes(search.toLowerCase()) || (p.username || '').includes(search))
  const perPage = 10; const totalPages = Math.ceil(filtered.length / perPage); const paged = filtered.slice((page - 1) * perPage, page * perPage)
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>👥 Kelola User & Akun Login</h2>
      <form onSubmit={tambah} style={{ ...cardWhite, marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }} className="grid-form"><div><div style={label}>NAMA</div><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} /></div><div><div style={label}>USERNAME / NIK</div><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} /></div><div><div style={label}>PASSWORD</div><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} /></div><div><div style={label}>ROLE</div><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select></div><button style={{ gridColumn: 'span 2', background: '#2563eb', color: '#fff', border: 0, padding: 13, borderRadius: 14, fontWeight: 800 }}>+ Tambah User</button></form>
      <div style={{ ...cardWhite, marginTop: 12 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama / username..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} /><div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{paged.map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: 14, borderRadius: 14, flexWrap: 'wrap', gap: 8 }}><div><b>{p.nama}</b><div style={{ fontSize: 12, color: '#64748b' }}>{p.username} • Password: {p.password}</div></div><div style={{ display: 'flex', gap: 6 }}><span style={{ background: '#eef2ff', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{p.role}</span><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>)}</div><Pagination page={page} totalPages={totalPages} onPage={setPage} /></div>
    </div>
  )
}

function HasilUjian() {
  const [hasil, setHasil] = useState([]); const [pendaftar, setPendaftar] = useState([]); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [filters, setFilters] = useState({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'nilai_desc' })
  useEffect(() => {
    supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('pendaftaran_peserta').select('*').then(({ data }) => setPendaftar(data || []))
  }, [])
  const pendaftarByNik = useMemo(() => { const m = {}; pendaftar.forEach((p) => m[p.nik] = p); return m }, [pendaftar])
  const gabung = useMemo(() => hasil.map((h) => ({ ...h, ...(pendaftarByNik[h.username] || {}) })), [hasil, pendaftarByNik])
  const groups = useMemo(() => rankingPerGrup([...gabung]), [gabung])
  const daftarGrup = useMemo(() => Object.keys(groups).sort(), [groups])
  const pemenangPerGrup = useMemo(() => {
    return daftarGrup.map((key) => {
      const arr = groups[key]
      const pemenang = arr.filter((h) => h._rankGrup === 1)
      return { key, lowongan: arr[0]?.lowongan || '-', desa: arr[0]?.desa || '-', kecamatan: arr[0]?.kecamatan || '-', total: arr.length, pemenang, seri: pemenang.length > 1 }
    })
  }, [groups, daftarGrup])
  const filtered = useMemo(() => {
    let d = gabung.filter((h) => (!filters.provinsi || h.provinsi === filters.provinsi) && (!filters.kabupaten || h.kabupaten === filters.kabupaten) && (!filters.kecamatan || h.kecamatan === filters.kecamatan) && (!filters.desa || h.desa === filters.desa) && (!filters.lowongan || h.lowongan === filters.lowongan) && (h.nama || '').toLowerCase().includes(search.toLowerCase()))
    if (filters.sort === 'nilai_desc') d.sort((a, b) => b.nilai - a.nilai)
    if (filters.sort === 'nilai_asc') d.sort((a, b) => a.nilai - b.nilai)
    if (filters.sort === 'nama_asc') d.sort((a, b) => (a.nama || '').localeCompare(b.nama || ''))
    return d
  }, [gabung, filters, search])
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const perPage = 10; const totalPages = Math.ceil(filtered.length / perPage); const paged = filtered.slice((page - 1) * perPage, page * perPage)
  const resetFilter = () => { setFilters({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'nilai_desc' }); setSearch(''); setPage(1) }
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>🏆 Hasil Ujian — Ranking Per Lowongan + Desa</h2>
      <p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 0' }}>Bukan ranking global 1-1000 lagi. Tiap Desa + Lowongan punya juara 1 sendiri. Nilai sama = SERI, peringkat sama, dua-duanya pemenang. Tanpa passing grade.</p>
      <div style={{ ...cardWhite, marginTop: 12, background: 'linear-gradient(180deg,#fffbeb,#fff)' }}>
        <b>🏆 Pemenang Per Lowongan + Desa ({pemenangPerGrup.length} Grup)</b>
        <p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 10px' }}>Ini yang diumumkan ke desa. Kalau SERI, dua-duanya pemenang, panitia yang tentukan / musyawarah.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {pemenangPerGrup.length === 0 && <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada hasil ujian.</p>}
          {pemenangPerGrup.map((g) => (
            <div key={g.key} style={{ background: '#fff', border: g.seri ? '2px solid #f59e0b' : '1px solid #eef2ff', padding: 14, borderRadius: 14, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div><b style={{ fontSize: 14 }}>{g.lowongan}</b><div style={{ fontSize: 12, color: '#64748b' }}>📍 Desa {g.desa}, Kec. {g.kecamatan} • {g.total} peserta</div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {g.pemenang.map((p) => <span key={p.id} style={{ background: '#fef3c7', border: '1px solid #f59e0b', padding: '6px 10px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>🏆 #{p._rankGrup} {p.nama} — Nilai {p.nilai} ({p.benar}/{p.total_soal})</span>)}
                </div>
              </div>
              {g.seri && <span style={{ background: '#f59e0b', color: '#fff', padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, height: 'fit-content' }}>🤝 SERI — {g.pemenang.length} PEMENANG</span>}
              {!g.seri && <span style={{ background: '#dcfce7', color: '#16a34a', padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, height: 'fit-content' }}>✅ 1 PEMENANG</span>}
            </div>
          ))}
        </div>
        <button onClick={() => downloadCSV('pemenang-per-desa-lowongan.csv', pemenangPerGrup.flatMap((g) => g.pemenang.map((p) => ({ lowongan: g.lowongan, desa: g.desa, kecamatan: g.kecamatan, peringkat_di_grup: p._rankGrup, total_di_grup: g.total, seri: g.seri ? 'YA - SERI' : 'TIDAK', nama: p.nama, nik: p.username, nilai: p.nilai, benar: p.benar, total_soal: p.total_soal, status: 'PEMENANG' })))} style={{ marginTop: 12, background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>⬇ Export Pemenang Per Desa + Lowongan (CSV)</button>
      </div>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL UJIAN</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL GRUP (DESA + LOWONGAN)</span><div style={{ fontSize: 26, fontWeight: 900 }}>{daftarGrup.length}</div><div style={{ fontSize: 11 }}>Tiap grup punya juara 1</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>RATA-RATA NILAI</span><div style={{ fontSize: 26, fontWeight: 900 }}>{avg}</div></div>
      </div>
      <div style={{ ...cardWhite, marginTop: 12 }}>
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama peserta..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} />
        <FilterBar filters={filters} setFilters={(f) => { setFilters(f); setPage(1) }} data={gabung} onReset={resetFilter} />
        <p style={{ fontSize: 12, color: '#64748b', margin: '10px 0 0' }}>💡 Pilih <b>Desa + Lowongan</b> di filter untuk liat ranking khusus grup itu. Peringkat di bawah ini adalah <b>peringkat di grupnya</b>, bukan global.</p>
        <button onClick={() => downloadCSV('hasil-ujian-per-grup.csv', filtered.map((h) => ({ peringkat_di_grup: h._rankGrup, total_di_grup: h._totalGrup, nama: h.nama, nik: h.username, nilai: h.nilai, benar: h.benar, total_soal: h.total_soal, lowongan: h.lowongan || '', desa: h.desa || '', kecamatan: h.kecamatan || '', status: h._rankGrup === 1 ? 'PEMENANG' : '' })))} style={{ marginTop: 10, background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>⬇ Export Ranking Per Grup CSV</button>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          {paged.map((h) => {
            const isPemenang = h._rankGrup === 1
            const seriDiGrup = gabung.filter((x) => x._keyGrup === h._keyGrup && x._rankGrup === 1).length > 1 && isPemenang
            return (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isPemenang ? '#fef3c7' : '#f8fafc', border: isPemenang ? '2px solid #f59e0b' : '1px solid #eef2ff', padding: 14, borderRadius: 14, flexWrap: 'wrap', gap: 8 }}>
                <div><b>#{h._rankGrup} {isPemenang ? '🏆' : h._rankGrup === 2 ? '🥈' : h._rankGrup === 3 ? '🥉' : ''} {h.nama} {seriDiGrup ? '🤝 SERI' : ''}</b><div style={{ fontSize: 12, color: '#64748b' }}>NIK: {h.username} • {h.benar}/{h.total_soal} benar • {h.lowongan || '—'} • Desa {h.desa || '—'}, {h.kecamatan || ''} • Peringkat #{h._rankGrup} dari {h._totalGrup} di grup ini • {new Date(h.created_at).toLocaleString('id-ID')}</div>{isPemenang && <span style={{ fontSize: 11, background: '#16a34a', color: '#fff', padding: '3px 8px', borderRadius: 20, fontWeight: 800 }}>PEMENANG {h.lowongan} - Desa {h.desa} {seriDiGrup ? '(SERI)' : ''}</span>}</div>
                <div style={{ textAlign: 'right' }}><div style={{ fontSize: 26, fontWeight: 900, color: isPemenang ? '#f59e0b' : '#0f172a' }}>{h.nilai}</div><button onClick={async () => { if (!confirm(`Reset ujian ${h.nama}? Nilai akan dihapus, dia bisa ujian lagi.`)) return; await supabase.from('hasil_ujian').delete().eq('id', h.id); await supabase.from('tokens').update({ dipakai: false, device_id: null }).eq('username', h.username); alert('Berhasil di-reset!'); window.location.reload() }} style={{ display: 'block', marginTop: 6, marginLeft: 'auto', background: '#fee2e2', color: '#dc2626', border: 0, padding: '6px 10px', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>🔄 Reset Ujian</button></div>
              </div>
            )
          })}
          {paged.length === 0 && <p>Belum ada hasil sesuai filter.</p>}
        </div>
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
    </div>
  )
}

function KelolaToken() {
  const [list, setList] = useState([]); const [pendaftar, setPendaftar] = useState([]); const [gel, setGel] = useState(null); const [search, setSearch] = useState(''); const [page, setPage] = useState(1)
  const [gelForm, setGelForm] = useState({ nama: 'Gelombang 1', jadwal_mulai: '', jadwal_selesai: '', durasi_menit: 120 })
  const load = async () => {
    const { data } = await supabase.from('tokens').select('*').order('id', { ascending: false }); setList(data || [])
    const { data: p } = await supabase.from('pendaftaran_peserta').select('*').order('nama'); setPendaftar(p || [])
    const g = await getGelombangAktif(); setGel(g); if (g) setGelForm({ nama: g.nama, jadwal_mulai: g.jadwal_mulai ? new Date(new Date(g.jadwal_mulai).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '', jadwal_selesai: g.jadwal_selesai ? new Date(new Date(g.jadwal_selesai).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '', durasi_menit: g.durasi_menit || 120 })
  }
  useEffect(() => { load() }, [])
  const simpanGelombang = async (e) => { e.preventDefault(); if (!gel) { const { error } = await supabase.from('gelombang').insert([{ nama: gelForm.nama, jadwal_mulai: gelForm.jadwal_mulai ? new Date(gelForm.jadwal_mulai).toISOString() : null, jadwal_selesai: gelForm.jadwal_selesai ? new Date(gelForm.jadwal_selesai).toISOString() : null, durasi_menit: gelForm.durasi_menit, status: 'belum' }]); if (error) return alert(error.message) } else { const { error } = await supabase.from('gelombang').update({ nama: gelForm.nama, jadwal_mulai: gelForm.jadwal_mulai ? new Date(gelForm.jadwal_mulai).toISOString() : null, jadwal_selesai: gelForm.jadwal_selesai ? new Date(gelForm.jadwal_selesai).toISOString() : null, durasi_menit: gelForm.durasi_menit }).eq('id', gel.id); if (error) return alert(error.message) } alert('Jadwal gelombang disimpan!'); load() }
  const mulaiGelombang = async () => { if (!gel) return alert('Simpan jadwal dulu!'); if (!confirm('MULAI ujian sekarang? Semua token peserta langsung aktif.')) return; await supabase.from('gelombang').update({ status: 'berjalan' }).eq('id', gel.id); alert('✅ UJIAN DIMULAI! Peserta sekarang bisa masuk.'); load() }
  const tutupGelombang = async () => { if (!gel) return; if (!confirm('TUTUP ujian? Semua peserta yang belum selesai akan dipaksa kumpul.')) return; await supabase.from('gelombang').update({ status: 'selesai' }).eq('id', gel.id); alert('⏹ Ujian ditutup.'); load() }
  const resetGelombang = async () => { if (!gel) return; if (!confirm('Reset gelombang ke BELUM MULAI?')) return; await supabase.from('gelombang').update({ status: 'belum' }).eq('id', gel.id); load() }
  const buatSemuaToken = async () => {
    if (!confirm(`Buat token untuk ${pendaftar.length} pendaftar? Token lama yang sudah ada tidak dibuat ulang.`)) return
    let baru = 0
    for (const p of pendaftar) {
      const { data: cek } = await supabase.from('tokens').select('id').eq('username', p.nik).maybeSingle()
      if (cek) continue
      const kode = buatKodeToken(p.nama)
      const { error } = await supabase.from('tokens').insert([{ kode, nama_gelombang: gelForm.nama || 'Gelombang 1', aktif: true, username: p.nik, nama_peserta: p.nama, device_id: null, dipakai: false }])
      if (!error) baru++
    }
    alert(`Selesai! ${baru} token baru dibuat. Total token: ${list.length + baru}\nToken sudah tampil di dashboard masing-masing peserta.`)
    load()
  }
  const resetDevice = async (t) => { if (!confirm(`Reset device ${t.nama_peserta || t.username}?\nDia bisa login lagi dari HP lain. Tokennya tetap sama: ${t.kode}`)) return; await supabase.from('tokens').update({ device_id: null }).eq('id', t.id); alert('Device di-reset! Peserta bisa login dari HP lain.'); load() }
  const hapusToken = async (id) => { if (!confirm('Hapus token ini?')) return; await supabase.from('tokens').delete().eq('id', id); load() }
  const filtered = list.filter((t) => (t.nama_peserta || '').toLowerCase().includes(search.toLowerCase()) || (t.username || '').includes(search) || (t.kode || '').toLowerCase().includes(search.toLowerCase()))
  const perPage = 15; const totalPages = Math.ceil(filtered.length / perPage); const paged = filtered.slice((page - 1) * perPage, page * perPage)
  const buka = isGelombangBuka(gel)
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>🔑 Kelola Token Per Peserta + Gelombang</h2><p style={{ fontSize: 12, color: '#64748b' }}>1 peserta = 1 token = 1 device. Token tampil di dashboard masing-masing. 1 gelombang bisa 1000 peserta.</p>
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL TOKEN</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.length}</div><div style={{ fontSize: 11 }}>Dari {pendaftar.length} pendaftar</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>LAGI UJIAN (DEVICE TERKUNCI)</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((t) => t.device_id && !t.dipakai).length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>SUDAH DIPAKAI</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((t) => t.dipakai).length}</div></div>
        <div style={{ background: gel?.status === 'berjalan' ? 'linear-gradient(135deg,#16a34a,#22c55e)' : 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>STATUS GELOMBANG</span><div style={{ fontSize: 18, fontWeight: 900 }}>{gel?.status?.toUpperCase() || '—'}</div><div style={{ fontSize: 11 }}>{buka ? '🟢 PESERTA BISA MASUK' : '🔴 PESERTA BELUM BISA MASUK'}</div></div>
      </div>
      <form onSubmit={simpanGelombang} style={{ ...cardWhite, marginTop: 12 }}>
        <b>🎯 Atur Gelombang (Gabungan: Jadwal Otomatis + Tombol Manual)</b>
        <p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 12px' }}>Kalau panitia lupa pencet MULAI, jadwal akan buka otomatis. Kalau panitia pencet MULAI duluan, langsung kebuka walau belum jamnya.</p>
        <div className="grid-form" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 120px', gap: '4px 12px' }}>
          <div><div style={label}>NAMA GELOMBANG</div><input value={gelForm.nama} onChange={(e) => setGelForm({ ...gelForm, nama: e.target.value })} style={input} /></div>
          <div><div style={label}>JADWAL MULAI</div><input type="datetime-local" value={gelForm.jadwal_mulai} onChange={(e) => setGelForm({ ...gelForm, jadwal_mulai: e.target.value })} style={input} /></div>
          <div><div style={label}>JADWAL SELESAI (TIMER TETAP JALAN)</div><input type="datetime-local" value={gelForm.jadwal_selesai} onChange={(e) => setGelForm({ ...gelForm, jadwal_selesai: e.target.value })} style={input} /></div>
          <div><div style={label}>DURASI (MENIT)</div><input type="number" value={gelForm.durasi_menit} onChange={(e) => setGelForm({ ...gelForm, durasi_menit: Number(e.target.value) })} style={input} /></div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>💾 Simpan Jadwal</button>
          <button type="button" onClick={mulaiGelombang} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>▶ MULAI UJIAN SEKARANG</button>
          <button type="button" onClick={tutupGelombang} style={{ background: '#dc2626', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>⏹ TUTUP PAKSA</button>
          <button type="button" onClick={resetGelombang} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>🔄 Reset ke Belum Mulai</button>
        </div>
      </form>
      <div style={{ ...cardWhite, marginTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div><b>Buat Token Untuk Semua Pendaftar</b><div style={{ fontSize: 12, color: '#64748b' }}>Klik sekali, {pendaftar.length} token langsung jadi. Yang sudah punya token tidak dibuat ulang.</div></div>
        <button onClick={buatSemuaToken} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '13px 20px', borderRadius: 14, fontWeight: 800 }}>🔑 Buat {pendaftar.length} Token Sekaligus</button>
      </div>
      <div style={{ ...cardWhite, marginTop: 12 }}>
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama / NIK / kode token..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          {paged.map((t) => (
            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: 14, borderRadius: 14, flexWrap: 'wrap', gap: 10 }}>
              <div><b>{t.nama_peserta || '—'}</b> <span style={{ fontSize: 11, background: '#fef3c7', padding: '3px 8px', borderRadius: 20, fontWeight: 800 }}>{t.kode}</span><div style={{ fontSize: 12, color: '#64748b' }}>NIK: {t.username || '—'} • Device: {t.device_id ? '🔒 Terkunci (' + t.device_id.slice(0, 12) + '...)' : '⚪ Belum terkunci'} • {t.dipakai ? '✅ Sudah dipakai' : '⏳ Belum dipakai'}</div></div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {t.device_id && <button onClick={() => resetDevice(t)} style={{ background: '#eef2ff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🔓 Reset Device</button>}
                <button onClick={() => hapusToken(t.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button>
              </div>
            </div>
          ))}
          {paged.length === 0 && <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada token. Klik Buat Token Sekaligus di atas.</p>}
        </div>
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
    </div>
  )
}

function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [form, setForm] = useState({ kategori: 'agama', pertanyaan: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList((data || []).map(normSoal)))
  useEffect(() => { load() }, [])
  const simpan = async (e) => { e.preventDefault(); if (!form.pertanyaan || !form.opsi_a || !form.opsi_b) return alert('Pertanyaan + Opsi A + Opsi B wajib diisi!'); const { error } = await supabase.from('soal').insert([form]); if (error) return alert(error.message); alert('Soal ditambah!'); setForm({ kategori: 'agama', pertanyaan: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', kunci_jawaban: 'A' }); setShowForm(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus soal?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  const filtered = list.filter((s) => (s.pertanyaan || '').toLowerCase().includes(search.toLowerCase()) || (s.kategori || '').toLowerCase().includes(search.toLowerCase()))
  const perPage = 10; const totalPages = Math.ceil(filtered.length / perPage); const paged = filtered.slice((page - 1) * perPage, page * perPage)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>📚 Kelola Soal</h2><p style={{ fontSize: 12, color: '#64748b' }}>Total {list.length} soal • Halaman {page}/{totalPages || 1}</p></div>{bisaEdit && <button onClick={() => setShowForm(!showForm)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 14, fontWeight: 800 }}>{showForm ? '✕ Tutup' : '+ Buat Soal Baru'}</button>}</div>
      {bisaEdit && showForm && <form onSubmit={simpan} style={{ ...cardWhite, marginTop: 12 }}>
        <div><div style={label}>KATEGORI</div><select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} style={input}><option value="agama">agama</option><option value="TWK">TWK</option><option value="TIU">TIU</option><option value="TKP">TKP</option><option value="Desa">Desa</option><option value="Umum">Umum</option></select></div>
        <div style={{ marginTop: 8 }}><div style={label}>PERTANYAAN</div><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 80 }} placeholder="Tulis soal..." /></div>
        {['a', 'b', 'c', 'd'].map((k) => <div key={k} style={{ marginTop: 8 }}><div style={label}>OPSI {k.toUpperCase()}</div><input value={form['opsi_' + k]} onChange={(e) => setForm({ ...form, ['opsi_' + k]: e.target.value })} style={input} placeholder={'Opsi ' + k.toUpperCase()} /></div>)}
        <div style={{ marginTop: 8 }}><div style={label}>KUNCI JAWABAN</div><select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option>A</option><option>B</option><option>C</option><option>D</option></select></div>
        <button style={{ width: '100%', marginTop: 10, background: '#16a34a', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800 }}>💾 Simpan Soal</button></form>}
      <div style={{ ...cardWhite, marginTop: 12 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari soal / kategori..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} /><div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{paged.map((s, i) => { const nomor = (page - 1) * perPage + i + 1; return (<div key={s.id} style={{ background: '#f8fafc', padding: 14, borderRadius: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}><b>Soal {nomor} • {s.kategori}</b><span style={{ background: '#dcfce7', padding: '4px 10px', borderRadius: 20, fontSize: 12 }}>Kunci: {s.kunci_jawaban}</span></div><p style={{ margin: '8px 0' }}>{s.pertanyaan}</p><div style={{ fontSize: 12, color: '#64748b' }}>A. {s.opsi_a} • B. {s.opsi_b} • C. {s.opsi_c} • D. {s.opsi_d}</div>{bisaEdit && <button onClick={() => hapus(s.id)} style={{ marginTop: 8, background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🗑 Hapus</button>}</div>) })}</div><Pagination page={page} totalPages={totalPages} onPage={setPage} /></div>
    </div>
  )
}

function DashboardPeserta() {
  const user = getUser(); const nav = useNavigate()
  const [hasil, setHasil] = useState([]); const [allHasil, setAllHasil] = useState([]); const [tokenSaya, setTokenSaya] = useState(null); const [gel, setGel] = useState(null); const [loadingToken, setLoadingToken] = useState(true)
  const [rankingGrup, setRankingGrup] = useState({ rank: 0, total: 0, lowongan: '-', desa: '-', grup: [], seri: false })
  useEffect(() => {
    supabase.from('hasil_ujian').select('*').eq('username', user?.username).order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('tokens').select('*').eq('username', user?.username).maybeSingle().then(({ data }) => { setTokenSaya(data); setLoadingToken(false) })
    getGelombangAktif().then(setGel)
    const loadAll = async () => {
      const { data: hasilAll } = await supabase.from('hasil_ujian').select('*').order('nilai', { ascending: false })
      const { data: pendaftarAll } = await supabase.from('pendaftaran_peserta').select('nik, lowongan, desa, kecamatan')
      const mapP = {}; (pendaftarAll || []).forEach((p) => mapP[p.nik] = p)
      const gabungAll = (hasilAll || []).map((h) => ({ ...h, lowongan: mapP[h.username]?.lowongan || '-', desa: mapP[h.username]?.desa || '-', kecamatan: mapP[h.username]?.kecamatan || '-' }))
      setAllHasil(gabungAll)
      const sayaP = mapP[user?.username]
      if (sayaP) {
        const grup = gabungAll.filter((x) => x.lowongan === sayaP.lowongan && x.desa === sayaP.desa).sort((a, b) => b.nilai - a.nilai)
        let rank = 0; let prev = null
        grup.forEach((x, idx) => { if (x.nilai !== prev) { rank = idx + 1; prev = x.nilai } x._rankGrup = rank })
        const sayaDiGrup = grup.find((x) => x.username === user.username)
        setRankingGrup({ rank: sayaDiGrup?._rankGrup || 0, total: grup.length, lowongan: sayaP.lowongan, desa: sayaP.desa, grup, seri: grup.filter((x) => x._rankGrup === 1).length > 1 })
      }
    }
    loadAll()
  }, [])
  if (!user) return <Navigate to="/login" replace />
  const nilaiTerakhir = hasil[0]?.nilai || 0
  const sudahUjian = hasil.length > 0
  const adaTokenTersimpan = !!localStorage.getItem('cat_token')
  const gelombangBuka = isGelombangBuka(gel)
  const masukUjian = () => {
    if (sudahUjian) { alert(`⚠️ Kamu sudah pernah ujian!\nNilai kamu: ${nilaiTerakhir}`); return }
    if (!tokenSaya) { alert('⛔ Token kamu belum dibuat panitia!\nTunggu panitia buat token, atau hubungi panitia.'); return }
    if (!gelombangBuka) {
      if (gel?.status === 'selesai') return alert('⏹ Ujian sudah ditutup panitia.')
      return alert(`⏳ Ujian Belum Dibuka!\nGelombang: ${gel?.nama || '—'}\nJadwal: ${gel?.jadwal_mulai ? new Date(gel.jadwal_mulai).toLocaleString('id-ID') : 'Menunggu panitia pencet MULAI'}\nTunggu panitia memulai ujian.`)
    }
    localStorage.setItem('cat_nik', user.username); localStorage.setItem('cat_token', tokenSaya.kode); localStorage.setItem('cat_token_time', Date.now().toString()); nav('/ujian')
  }
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/dashboard', icon: '📝', label: 'Mulai Ujian' }, { path: '/dashboard', icon: '📊', label: 'Hasil Saya' }, { path: '/dashboard', icon: '👤', label: 'Profil Saya' }]
  return (
    <LayoutDark menus={menus} user={user} activePath="/dashboard" title="STUDENT DASHBOARD" subtitle="CAT Desa • Peserta">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>OVERVIEW</h2><span style={{ background: '#fff', padding: '8px 12px', borderRadius: 12, fontSize: 12 }}>Hi, {user.nama} 👋 • Device: {getDeviceId().slice(0, 12)}...</span></div>
      <div style={{ background: tokenSaya ? 'linear-gradient(135deg,#0f172a,#312e81)' : '#fef3c7', color: tokenSaya ? '#fff' : '#0f172a', border: tokenSaya ? 'none' : '2px solid #f59e0b', padding: 18, borderRadius: 20, marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 1, opacity: 0.8 }}>🔑 TOKEN UJIAN KAMU (PRIBADI, JANGAN DIBAGIKAN)</div>
          {loadingToken ? <div style={{ fontSize: 16, fontWeight: 900, marginTop: 6 }}>Memuat token...</div> : tokenSaya ? (
            <>
              <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 2, marginTop: 4 }}>{tokenSaya.kode}</div>
              <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>{tokenSaya.dipakai ? '✅ Sudah dipakai ujian' : tokenSaya.device_id ? '🔒 Sudah terkunci ke device ini' : '⚪ Belum terkunci ke device — akan terkunci saat pertama masuk ujian'} • Berlaku hanya untuk NIK {user.username} + 1 device ini</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 16, fontWeight: 900, marginTop: 6 }}>⏳ Token Belum Dibuat</div>
              <div style={{ fontSize: 12, color: '#92400e' }}>Panitia belum membuat token untuk kamu. Tunggu / hubungi panitia. Kamu tidak perlu minta token ke peserta lain, karena token orang lain tidak bisa dipakai di NIK kamu.</div>
            </>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, opacity: 0.8 }}>STATUS GELOMBANG</div>
          <div style={{ fontSize: 14, fontWeight: 900 }}>{gel?.nama || '—'} • {gel?.status?.toUpperCase() || '—'}</div>
          <div style={{ fontSize: 11, opacity: 0.8 }}>{gelombangBuka ? '🟢 UJIAN TERBUKA — BISA MASUK' : '🔴 UJIAN BELUM DIBUKA'}</div>
          <div style={{ fontSize: 11, opacity: 0.8 }}>{gel?.jadwal_mulai ? new Date(gel.jadwal_mulai).toLocaleString('id-ID') : ''} → {gel?.jadwal_selesai ? new Date(gel.jadwal_selesai).toLocaleString('id-ID') : ''}</div>
        </div>
      </div>
      {adaTokenTersimpan && !sudahUjian && <div style={{ background: '#dbeafe', border: '2px solid #2563eb', padding: 14, borderRadius: 14, marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}><div><b>⏸️ Ujianmu Belum Selesai!</b><div style={{ fontSize: 12, color: '#334155' }}>Jawabanmu tersimpan, timer tetap jalan. Klik Lanjut untuk kembali.</div></div><button onClick={masukUjian} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 20px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>▶ Lanjut Ujian</button></div>}
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL TESTS</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>NILAI TERBAIK SAYA</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length ? Math.max(...hasil.map((h) => h.nilai)) : 0}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>🏆 PERINGKAT SAYA DI GRUP</span><div style={{ fontSize: 26, fontWeight: 900 }}>{rankingGrup.rank > 0 ? '#' + rankingGrup.rank : '—'}</div><div style={{ fontSize: 11 }}>dari {rankingGrup.total} orang • {rankingGrup.lowongan} - Desa {rankingGrup.desa}</div><div style={{ fontSize: 11 }}>{rankingGrup.rank === 1 && rankingGrup.total > 0 ? (rankingGrup.seri ? '🤝 SERI JUARA 1 — Kamu pemenang (seri)' : '🏆 KAMU PEMENANG DI GRUP INI') : ''}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>NILAI TERAKHIR</span><div style={{ fontSize: 26, fontWeight: 900 }}>{nilaiTerakhir}</div></div>
      </div>
      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>MY RESULTS</b>{hasil.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada ujian. Tunggu gelombang dibuka panitia, lalu klik Masuk Ujian.</p> : hasil.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{new Date(h.created_at).toLocaleDateString('id-ID')} • {h.benar}/{h.total_soal} benar</span><b>Nilai: {h.nilai}</b></div>)}
          {sudahUjian ? (
            <div style={{ marginTop: 14, background: '#fef3c7', border: '2px solid #f59e0b', padding: 16, borderRadius: 14, textAlign: 'center' }}>
              <div style={{ fontSize: 22 }}>⚠️</div><b style={{ fontSize: 14 }}>Kamu Sudah Pernah Ujian!</b>
              <p style={{ fontSize: 13, margin: '6px 0' }}>Nilai Terakhir: <b>{nilaiTerakhir}</b> • Benar {hasil[0]?.benar}/{hasil[0]?.total_soal} • Peringkat #{rankingGrup.rank > 0 ? rankingGrup.rank : '-'} dari {rankingGrup.total} di grup {rankingGrup.lowongan} - Desa {rankingGrup.desa} {rankingGrup.seri && rankingGrup.rank === 1 ? '(SERI)' : ''}</p>
              <p style={{ fontSize: 12, color: '#92400e', margin: 0 }}>Ujian hanya 1x. Kalau mau ujian ulang, hubungi Panitia / Admin untuk reset.</p>
            </div>
          ) : adaTokenTersimpan ? (
            <button onClick={masukUjian} style={{ width: '100%', marginTop: 14, background: '#f59e0b', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800 }}>▶ Lanjut Ujian — Soal Terakhir Tersimpan</button>
          ) : (
            <button onClick={masukUjian} style={{ width: '100%', marginTop: 14, background: gelombangBuka ? '#2563eb' : '#94a3b8', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800 }}>{gelombangBuka ? '▶ Masuk Ujian Dengan Token Saya' : '⏳ Menunggu Panitia Membuka Ujian'}</button>
          )}
          {!gelombangBuka && !sudahUjian && <p style={{ fontSize: 12, color: '#64748b', textAlign: 'center', marginTop: 8 }}>Token kamu sudah ada di atas, tapi ujian belum dibuka panitia. Tunggu sampai jadwal / panitia pencet MULAI.</p>}
        </div>
        <div style={cardWhite}><b>🏆 RANKING DI GRUP KAMU</b><div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>{rankingGrup.lowongan} - Desa {rankingGrup.desa} • {rankingGrup.total} peserta • Tanpa passing grade</div>{(rankingGrup.grup || []).slice(0, 10).map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px', fontSize: 12, fontWeight: h.username === user.username ? 800 : 400, background: h.username === user.username ? '#fef3c7' : 'transparent', borderRadius: 8 }}><span>#{h._rankGrup} {h._rankGrup === 1 ? '🏆' : ''} {h.nama} {h.username === user.username ? '(Kamu)' : ''} {h._rankGrup === 1 && rankingGrup.seri ? '🤝 SERI' : ''}</span><b>{h.nilai}</b></div>)}{rankingGrup.total === 0 && <p style={{ fontSize: 12, color: '#64748b' }}>Belum ada hasil di grup kamu.</p>}</div>
      </div>
    </LayoutDark>
  )
}

function Ujian() {
  const nav = useNavigate(); const user = getUser()
  const [soal, setSoal] = useState([]); const [loading, setLoading] = useState(true); const [current, setCurrent] = useState(() => { try { return Number(localStorage.getItem('cat_current_' + getUser()?.username) || 0) } catch { return 0 } }); const [jawaban, setJawaban] = useState(() => { try { return JSON.parse(localStorage.getItem('cat_jawaban_' + getUser()?.username) || '{}') } catch { return {} } }); const [sisaDetik, setSisaDetik] = useState(120 * 60); const [selesai, setSelesai] = useState(false); const [nilai, setNilai] = useState(0); const [showConfirm, setShowConfirm] = useState(false); const [gel, setGel] = useState(null)
  useEffect(() => {
    if (!user) { nav('/login'); return }
    const tokenSimpan = localStorage.getItem('cat_token')
    const nikSimpan = localStorage.getItem('cat_nik')
    if (!tokenSimpan || !nikSimpan) { alert('⛔ Akses Ditolak!\nMasuk lewat dashboard peserta + token kamu sendiri.'); nav('/dashboard'); return }
    const deviceId = getDeviceId()
    supabase.from('tokens').select('*').eq('kode', tokenSimpan).eq('username', user.username).maybeSingle().then(({ data: tokenValid, error: tokenErr }) => {
      if (tokenErr || !tokenValid) { alert('⛔ Token ini bukan milik kamu!\nToken hanya berlaku untuk NIK pemiliknya. Pakai token yang tampil di dashboard kamu.'); localStorage.removeItem('cat_token'); nav('/dashboard'); return }
      if (tokenValid.dipakai) { alert('⛔ Token ini sudah dipakai ujian!\nUjian hanya 1x.'); localStorage.removeItem('cat_token'); nav('/dashboard'); return }
      getGelombangAktif().then((g) => {
        setGel(g)
        if (!isGelombangBuka(g)) { alert('⏳ Ujian belum dibuka panitia!\nTunggu panitia pencet MULAI / sampai jadwalnya.'); nav('/dashboard'); return }
        if (tokenValid.device_id && tokenValid.device_id !== deviceId) {
          alert(`🔒 Token ini sudah terkunci ke device lain!\nDevice terkunci: ${tokenValid.device_id.slice(0, 12)}...\nDevice kamu sekarang: ${deviceId.slice(0, 12)}...\nHubungi Panitia / Admin untuk Reset Device kalau kamu ganti HP.`)
          nav('/dashboard'); return
        }
        if (!tokenValid.device_id) {
          supabase.from('tokens').update({ device_id: deviceId }).eq('id', tokenValid.id).then(() => {})
        }
        supabase.from('hasil_ujian').select('*').eq('username', user.username).then(({ data }) => {
          if (data && data.length > 0) { alert(`⚠️ Kamu sudah pernah ujian!\nNilai kamu: ${data[0].nilai}`); localStorage.removeItem('cat_token'); nav('/dashboard'); return }
          if (g?.jadwal_selesai) {
            const sisa = Math.floor((new Date(g.jadwal_selesai).getTime() - Date.now()) / 1000)
            setSisaDetik(Math.max(0, sisa))
          } else if (g?.durasi_menit) {
            const mulaiKey = 'cat_mulai_' + user.username
            let mulai = localStorage.getItem(mulaiKey)
            if (!mulai) { mulai = Date.now().toString(); localStorage.setItem(mulaiKey, mulai) }
            const sudahJalan = Math.floor((Date.now() - Number(mulai)) / 1000)
            setSisaDetik(Math.max(0, (g.durasi_menit * 60) - sudahJalan))
          }
          supabase.from('soal').select('*').order('id').limit(100).then(({ data: soalData, error }) => {
            if (error) { alert('Gagal load soal: ' + error.message); nav('/dashboard'); return }
            if (!soalData || soalData.length === 0) { alert('Soal belum ada. Hubungi admin!'); nav('/dashboard'); return }
            const soalValid = soalData.map(normSoal).filter((s) => s.pertanyaan && (s.opsi_a || s.opsi_b))
            if (soalValid.length === 0) { alert('Soal ada tapi opsi kosong. Hubungi admin!'); nav('/dashboard'); return }
            setSoal(soalValid); setLoading(false)
          })
        })
      })
    })
  }, [])
  useEffect(() => {
    if (!loading && soal.length > 0 && user) {
      localStorage.setItem('cat_jawaban_' + user.username, JSON.stringify(jawaban))
      localStorage.setItem('cat_current_' + user.username, String(current))
      localStorage.setItem('cat_sisa_' + user.username, String(sisaDetik))
    }
  }, [jawaban, current, sisaDetik, loading])
  useEffect(() => { if (loading || selesai) return; if (sisaDetik <= 0) { handleSelesai(); return } const t = setTimeout(() => setSisaDetik(sisaDetik - 1), 1000); return () => clearTimeout(t) }, [sisaDetik, loading, selesai])
  const handleSelesai = async () => { let benar = 0; soal.forEach((s) => { if (jawaban[s.id] === s.kunci_jawaban) benar++ }); const n = soal.length ? Math.round((benar / soal.length) * 100) : 0; setNilai(n); setSelesai(true); localStorage.removeItem('cat_jawaban_' + user.username); localStorage.removeItem('cat_current_' + user.username); localStorage.removeItem('cat_sisa_' + user.username); localStorage.removeItem('cat_mulai_' + user.username); localStorage.removeItem('cat_token'); localStorage.removeItem('cat_nik'); await supabase.from('tokens').update({ dipakai: true }).eq('username', user.username); await supabase.from('hasil_ujian').insert([{ username: user.username, nama: user.nama, nilai: n, benar, total_soal: soal.length }]) }
  const hapusJawaban = () => { const baru = { ...jawaban }; delete baru[soal[current].id]; setJawaban(baru) }
  const pilihJawaban = (key) => { setJawaban({ ...jawaban, [soal[current].id]: key }) }
  if (!user) return null
  if (loading) return <div style={{ padding: 40 }}>Memeriksa token + device + gelombang... <br /><span style={{ fontSize: 13, color: '#64748b' }}>Kalau kamu tadi sudah jawab, jawabanmu akan dikembalikan otomatis. Timer tetap jalan.</span></div>
  if (selesai) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai Kamu: {nilai}</h1><p>Token sudah hangus (1x pakai), tidak bisa dipakai lagi.</p><button onClick={() => nav('/dashboard')} style={{ padding: '12px 20px', background: '#2563eb', color: '#fff', border: 0, borderRadius: 10, marginRight: 8 }}>Lihat Ranking →</button><button onClick={doLogout} style={{ padding: '12px 20px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 10 }}>Keluar</button></div>
  const s = soal[current]; const menit = Math.floor(sisaDetik / 60); const detik = sisaDetik % 60
  const opsi = [{ key: 'A', text: s.opsi_a }, { key: 'B', text: s.opsi_b }, { key: 'C', text: s.opsi_c }, { key: 'D', text: s.opsi_d }, { key: 'E', text: s.opsi_e }].filter(o => o.text && String(o.text).trim() !== '')
  const dijawab = Object.keys(jawaban).length; const belum = soal.length - dijawab
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/dashboard', icon: '📝', label: 'Mulai Ujian' }]
  return (
    <LayoutDark menus={menus} user={user} activePath="/ujian" title="STUDENT DASHBOARD" subtitle="CAT Desa • Peserta" hideNav={true}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, background: '#fff', padding: '14px 18px', borderRadius: 16, boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
        <div><b style={{ fontSize: 15 }}>📝 Ujian CAT Desa • {gel?.nama || ''}</b><div style={{ fontSize: 12, color: '#64748b' }}>{user.nama} • Token: {localStorage.getItem('cat_token')} • Device Terkunci 🔒 • 💾 Tersimpan otomatis • ⏰ Timer tetap jalan walau HP mati</div></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ background: '#dcfce7', color: '#16a34a', padding: '8px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>✅ Dijawab: {dijawab}</span>
          <span style={{ background: '#fee2e2', color: '#dc2626', padding: '8px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>⏳ Belum: {belum}</span>
          <span style={{ background: sisaDetik < 600 ? '#fee2e2' : '#fef3c7', color: sisaDetik < 600 ? '#dc2626' : '#92400e', padding: '8px 14px', borderRadius: 20, fontWeight: 900 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span>
        </div>
      </div>
      <div style={{ height: 8, background: '#e2e8f0', borderRadius: 20, marginTop: 12, overflow: 'hidden' }}><div style={{ width: `${(dijawab / soal.length) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#2563eb,#16a34a)', transition: 'width 0.3s' }} /></div>
      <p style={{ fontSize: 12, color: '#64748b', margin: '6px 0 0' }}>Progress: {dijawab}/{soal.length} ({Math.round((dijawab / soal.length) * 100)}%) • Refresh aman, jawaban tidak hilang, timer tetap jalan sampai {gel?.jadwal_selesai ? new Date(gel.jadwal_selesai).toLocaleTimeString('id-ID') : 'waktu habis'}</p>
      <div className="grid-ujian" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 14, marginTop: 12, alignItems: 'start' }}>
        <div style={cardWhite}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ background: '#eef2ff', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>Soal {current + 1} dari {soal.length} • {s.kategori}</span><span style={{ fontSize: 12, color: jawaban[s.id] ? '#16a34a' : '#dc2626', fontWeight: 700 }}>{jawaban[s.id] ? `✅ Sudah dijawab: ${jawaban[s.id]}` : '⚪ Belum dijawab'}</span></div>
          <h3 style={{ lineHeight: 1.7, fontSize: 17, margin: '16px 0' }}>{s.pertanyaan}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {opsi.map((o) => {
              const aktif = jawaban[s.id] === o.key
              return (
                <label key={o.key} onClick={() => pilihJawaban(o.key)} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', border: aktif ? '2px solid #2563eb' : '1px solid #e2e8f0', background: aktif ? '#eff6ff' : '#fff', padding: 14, borderRadius: 14, cursor: 'pointer' }}>
                  <span style={{ minWidth: 32, height: 32, borderRadius: '50%', background: aktif ? '#2563eb' : '#f1f5f9', color: aktif ? '#fff' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13 }}>{o.key}</span>
                  <span style={{ fontSize: 14, lineHeight: 1.6, paddingTop: 4 }}>{o.text}</span>
                  {aktif && <span style={{ marginLeft: 'auto', fontSize: 18 }}>✅</span>}
                </label>
              )
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button disabled={current === 0} onClick={() => setCurrent(current - 1)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>← Sebelumnya</button>
            {jawaban[s.id] && <button onClick={hapusJawaban} style={{ padding: '12px 16px', borderRadius: 12, border: '1px solid #fecaca', background: '#fee2e2', color: '#dc2626', fontWeight: 700, cursor: 'pointer' }}>🗑 Hapus Jawaban</button>}
            {current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={{ flex: 1, background: '#2563eb', color: '#fff', border: 0, padding: '12px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>Berikutnya →</button> : <button onClick={() => setShowConfirm(true)} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 0, padding: '12px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>✅ Selesai & Kumpulkan</button>}
          </div>
          <p style={{ fontSize: 12, color: '#64748b', marginTop: 10, textAlign: 'center' }}>Klik pilihan untuk menjawab, klik lagi pilihan lain untuk mengganti. Klik 🗑 Hapus Jawaban untuk mengosongkan.</p>
        </div>
        <div style={{ position: 'sticky', top: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={cardWhite}>
            <b>🧭 Navigasi Soal</b>
            <p style={{ fontSize: 11, color: '#64748b', margin: '4px 0 10px' }}>Klik nomor untuk loncat. Hijau = sudah dijawab.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {soal.map((item, i) => {
                const sudah = !!jawaban[item.id]
                const isCurrent = i === current
                return <button key={item.id} onClick={() => setCurrent(i)} style={{ aspectRatio: '1', borderRadius: 10, border: isCurrent ? '3px solid #2563eb' : '1px solid #e2e8f0', background: sudah ? '#16a34a' : isCurrent ? '#dbeafe' : '#fff', color: sudah ? '#fff' : isCurrent ? '#2563eb' : '#334155', fontWeight: isCurrent ? 900 : 700, cursor: 'pointer', fontSize: 13 }}>{i + 1}</button>
              })}
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 11, marginTop: 12, flexWrap: 'wrap' }}>
              <span>🟩 Dijawab ({dijawab})</span><span>⬜ Belum ({belum})</span><span>🔵 Sedang Dikerjakan</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button onClick={() => { const next = soal.findIndex((it, idx) => idx > current && !jawaban[it.id]); if (next !== -1) setCurrent(next); else alert('Semua soal setelah ini sudah dijawab!') }} style={{ flex: 1, background: '#fef3c7', border: '1px solid #f59e0b', padding: '10px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>⏭ Soal Belum Dijawab</button>
              <button onClick={() => setShowConfirm(true)} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 0, padding: '10px', borderRadius: 10, fontWeight: 800, cursor: 'pointer' }}>✅ Selesai</button>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg,#fef3c7,#dbeafe)', padding: 14, borderRadius: 16 }}>
            <b style={{ fontSize: 13 }}>💡 Tips</b>
            <ul style={{ fontSize: 12, color: '#475569', lineHeight: 1.7, paddingLeft: 16, margin: '6px 0 0' }}><li>Jawaban bisa diganti kapan aja sebelum kumpul</li><li>Soal ragu, lewati dulu, balik lagi lewat navigasi</li><li>Refresh aman, jawaban tersimpan, timer tetap jalan</li></ul>
          </div>
        </div>
      </div>
      {showConfirm && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}><div style={{ background: '#fff', padding: 24, borderRadius: 20, width: '100%', maxWidth: 420, textAlign: 'center' }}><div style={{ fontSize: 36 }}>⚠️</div><h3 style={{ margin: '10px 0 6px' }}>Kumpulkan Jawaban?</h3><p style={{ fontSize: 13, color: '#64748b' }}>Dijawab: <b>{dijawab}</b> • Belum: <b>{belum}</b><br />{belum > 0 ? 'Masih ada soal belum dijawab. Yakin mau kumpulkan sekarang?' : 'Semua soal sudah dijawab. Mantap!'}</p><div style={{ display: 'flex', gap: 8, marginTop: 16 }}><button onClick={() => setShowConfirm(false)} style={{ flex: 1, background: '#f1f5f9', border: 0, padding: 12, borderRadius: 12, fontWeight: 700 }}>Lanjut Kerjakan</button><button onClick={handleSelesai} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 0, padding: 12, borderRadius: 12, fontWeight: 800 }}>Ya, Kumpulkan ✅</button></div></div></div>}
    </LayoutDark>
  )
}

function Admin() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/admin-soal') setTab('soal'); else if (loc.pathname === '/admin-user') setTab('user'); else if (loc.pathname === '/admin-token') setTab('token'); else if (loc.pathname === '/admin-pantau') setTab('pantau'); else if (loc.pathname === '/admin-daftar') setTab('daftar'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/admin', icon: '🏠', label: 'Overview' }, { path: '/admin-daftar', icon: '📝', label: 'Pendaftaran' }, { path: '/admin-user', icon: '👥', label: 'Kelola User' }, { path: '/admin-pantau', icon: '🏆', label: 'Hasil Ujian' }, { path: '/admin-soal', icon: '📚', label: 'Kelola Soal' }, { path: '/admin-token', icon: '🔑', label: 'Kelola Token' }]
  return (<LayoutDark menus={menus} user={user} activePath={loc.pathname} title="ADMIN DASHBOARD" subtitle="CAT Desa • Admin">{tab === 'overview' && <AdminDashboard />}{tab === 'daftar' && <PendaftaranPeserta />}{tab === 'soal' && <KelolaSoal bisaEdit={true} />}{tab === 'user' && <KelolaUser />}{tab === 'token' && <KelolaToken />}{tab === 'pantau' && <HasilUjian />}</LayoutDark>)
}
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/panitia-token') setTab('token'); else if (loc.pathname === '/panitia-soal') setTab('soal'); else if (loc.pathname === '/panitia-daftar') setTab('daftar'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/panitia', icon: '🏠', label: 'Overview' }, { path: '/panitia-daftar', icon: '📝', label: 'Pendaftaran' }, { path: '/panitia', icon: '🏆', label: 'Hasil Ujian' }, { path: '/panitia-token', icon: '🔑', label: 'Kelola Token' }, { path: '/panitia-soal', icon: '📚', label: 'Lihat Soal' }]
  return (<LayoutDark menus={menus} user={user} activePath={loc.pathname} title="PANITIA DASHBOARD" subtitle="CAT Desa • Panitia">{tab === 'overview' && <AdminDashboard />}{tab === 'daftar' && <PendaftaranPeserta />}{tab === 'token' && <KelolaToken />}{tab === 'soal' && <KelolaSoal bisaEdit={false} />}</LayoutDark>)
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LandingLogin />} />
        <Route path="/dashboard" element={<RequireRole role="peserta"><DashboardPeserta /></RequireRole>} />
        <Route path="/ujian" element={<RequireRole role="peserta"><Ujian /></RequireRole>} />
        <Route path="/admin" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-soal" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-user" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-token" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-pantau" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/admin-daftar" element={<RequireRole role="admin"><Admin /></RequireRole>} />
        <Route path="/panitia" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="/panitia-token" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="/panitia-soal" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="/panitia-daftar" element={<RequireRole role="panitia"><Panitia /></RequireRole>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}