import LandingLogin from './pages/LandingLogin'
import LandingPage from './pages/LandingPage'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import LandingLogin from './pages/LandingLogin'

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
const input = { width: '100%', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, margin: '4px 0 0', boxSizing: 'border-box', fontSize: 14, background: '#f8fafc' }
const label = { fontSize: 11, fontWeight: 800, color: '#475569', letterSpacing: 0.5 }
const cardWhite = { background: '#fff', padding: 18, borderRadius: 20, boxShadow: '0 4px 20px rgba(15,23,42,0.05)' }

// ============ LAYOUT ============
function LayoutDark({ menus, children, user, activePath, title, subtitle }) {
  const nav = useNavigate(); const loc = useLocation()
  const isActive = (p) => loc.pathname === p || activePath === p
  return (
    <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex' }}>
      <aside className="sidebar-desktop" style={{ width: 240, minWidth: 240, background: 'linear-gradient(180deg,#0f172a,#1e1b4b,#312e81)', color: '#fff', padding: '18px 14px', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 18px' }}>
          <div style={{ width: 42, height: 42, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🎓</div>
          <div><div style={{ fontWeight: 900, fontSize: 14, lineHeight: 1.1 }}>{title}</div><div style={{ fontSize: 10, color: '#94a3b8', marginTop: 3 }}>{subtitle}</div></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {menus.map((m) => (
            <button key={m.path + m.label} onClick={() => nav(m.path)} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: isActive(m.path) ? '#2563eb' : 'transparent', color: '#fff', fontWeight: isActive(m.path) ? 700 : 500, cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10, alignItems: 'center' }}>{m.icon} {m.label}</button>
          ))}
          <button onClick={doLogout} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: 'transparent', color: '#fca5a5', cursor: 'pointer', fontSize: 13, display: 'flex', gap: 10 }}>🚪 Logout</button>
        </div>
        <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.08)', padding: 14, borderRadius: 16 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><div style={{ width: 40, height: 40, background: '#f59e0b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👤</div><div><div style={{ fontSize: 13, fontWeight: 700 }}>{user?.nama}</div><div style={{ fontSize: 10, color: '#94a3b8' }}>{user?.role} • {user?.username}</div></div></div>
        </div>
      </aside>
      <div style={{ flex: 1, minWidth: 0, paddingBottom: 100 }}>
        <div className="header-mobile" style={{ background: '#fff', padding: '12px 16px', display: 'none', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontSize: 22 }}>🎓</span><b style={{ fontSize: 13 }}>{title}</b></div><button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Keluar</button></div>
        <div style={{ maxWidth: 1250, margin: '0 auto', padding: '16px 16px 0' }}>{children}</div>
      </div>
      <nav className="bottom-nav" style={{ display: 'none', position: 'fixed', bottom: 12, left: 12, right: 12, background: '#0f172a', borderRadius: 24, padding: '8px', zIndex: 30, boxShadow: '0 12px 30px rgba(0,0,0,0.35)', justifyContent: 'space-around', gap: 4 }}>
        {menus.slice(0, 5).map((m) => <button key={m.path + m.label} onClick={() => nav(m.path)} style={{ flex: 1, minWidth: 0, background: isActive(m.path) ? '#2563eb' : 'rgba(255,255,255,0.08)', color: '#fff', border: 0, borderRadius: 18, padding: '10px 2px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}><span style={{ fontSize: 22 }}>{m.icon}</span><span style={{ fontSize: 10, fontWeight: isActive(m.path) ? 800 : 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>{m.label}</span>{isActive(m.path) && <span style={{ width: 18, height: 3, background: '#fff', borderRadius: 10 }} />}</button>)}
      </nav>
      <style>{`
        @media (max-width: 768px){
          .sidebar-desktop{ display:none !important }
          .header-mobile{ display:flex !important }
          .bottom-nav{ display:flex !important }
          .grid-5, .grid-4, .grid-3, .grid-2{ grid-template-columns: 1fr !important }
          .grid-form{ grid-template-columns: 1fr !important }
        }
      `}</style>
    </div>
  )
}

// ============ OVERVIEW ADMIN - ISI SESUAI KONTEN ASLI ============
function AdminDashboard() {
  const [users, setUsers] = useState([]); const [hasil, setHasil] = useState([]); const [soal, setSoal] = useState([]); const [pendaftar, setPendaftar] = useState([]); const [tokens, setTokens] = useState([])
  const [filter, setFilter] = useState('Semua')
  useEffect(() => {
    supabase.from('users').select('*').then(({ data }) => setUsers(data || []))
    supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('soal').select('*').then(({ data }) => setSoal(data || []))
    supabase.from('pendaftaran_peserta').select('*').order('created_at', { ascending: false }).then(({ data }) => setPendaftar(data || []))
    supabase.from('tokens').select('*').then(({ data }) => setTokens(data || []))
  }, [])
  const pesertaUser = users.filter((u) => (u.role || 'peserta') === 'peserta')
  const totalPeserta = Math.max(pesertaUser.length, pendaftar.length)
  const sudahUjian = hasil.length
  const belumUjian = Math.max(0, totalPeserta - sudahUjian)
  const lulus = hasil.filter((h) => h.nilai >= 70).length
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const failRate = hasil.length ? Math.round(((hasil.length - lulus) / hasil.length) * 100) : 0
  const distinction = hasil.filter((h) => h.nilai >= 90).length
  const tokenAktif = tokens.find((t) => t.aktif)
  const top = [...hasil].sort((a, b) => b.nilai - a.nilai).slice(0, 5)
  const filteredHasil = filter === 'Semua' ? hasil : filter === 'Lulus' ? hasil.filter((h) => h.nilai >= 70) : hasil.filter((h) => h.nilai < 70)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>OVERVIEW <span style={{ fontSize: 11, fontWeight: 500, color: '#64748b' }}>• CAT Desa • Data Real dari Supabase</span></h2><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 0' }}>Pendaftar: <b>{pendaftar.length}</b> • User Peserta: <b>{pesertaUser.length}</b> • Soal: <b>{soal.length}</b> • Token Aktif: <b>{tokenAktif ? tokenAktif.kode : 'Belum ada'}</b></p></div>
        <div style={{ display: 'flex', gap: 6 }}><button onClick={() => setFilter('Semua')} style={{ padding: '8px 14px', borderRadius: 20, border: 0, background: filter === 'Semua' ? '#0f172a' : '#fff', color: filter === 'Semua' ? '#fff' : '#333', fontWeight: 700 }}>Semua</button><button onClick={() => setFilter('Lulus')} style={{ padding: '8px 14px', borderRadius: 20, border: 0, background: filter === 'Lulus' ? '#16a34a' : '#fff', color: filter === 'Lulus' ? '#fff' : '#333', fontWeight: 700 }}>Lulus</button><button onClick={() => setFilter('Belum')} style={{ padding: '8px 14px', borderRadius: 20, border: 0, background: filter === 'Belum' ? '#ef4444' : '#fff', color: filter === 'Belum' ? '#fff' : '#333', fontWeight: 700 }}>Belum Lulus</button></div>
      </div>
      <div className="grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 14 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 20 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>TOTAL PENDAFTAR</span><span>👥</span></div><div style={{ fontSize: 28, fontWeight: 900 }}>{pendaftar.length}</div><div style={{ fontSize: 11 }}>Form Pendaftaran</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 20 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>SUDAH UJIAN</span><span>🎓</span></div><div style={{ fontSize: 28, fontWeight: 900 }}>{sudahUjian}</div><div style={{ fontSize: 11 }}>Belum: {belumUjian} orang</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 20 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>DISTINCTIONS ≥90</span><span>🏅</span></div><div style={{ fontSize: 28, fontWeight: 900 }}>{distinction}</div><div style={{ fontSize: 11 }}>Nilai istimewa</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 20 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>RATA-RATA NILAI</span><span>📊</span></div><div style={{ fontSize: 28, fontWeight: 900 }}>{avg}</div><div style={{ fontSize: 11 }}>Dari {hasil.length} ujian</div></div>
        <div style={{ background: 'linear-gradient(135deg,#06b6d4,#2563eb)', color: '#fff', padding: 16, borderRadius: 20 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11 }}>GAGAL / BELUM LULUS</span><span>📉</span></div><div style={{ fontSize: 28, fontWeight: 900 }}>{failRate}%</div><div style={{ fontSize: 11 }}>{hasil.length - lulus} dari {hasil.length} ujian</div></div>
      </div>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 320px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>HASIL UJIAN TERBARU</b><p style={{ fontSize: 11, color: '#64748b' }}>Filter: {filter} • Data dari tabel hasil_ujian</p>{filteredHasil.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada hasil ujian. Hasil muncul otomatis setelah peserta klik Selesai.</p> : filteredHasil.slice(0, 5).map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span><b>{h.nama}</b><br /><span style={{ fontSize: 11, color: '#64748b' }}>{h.username} • {h.benar}/{h.total_soal} benar</span></span><span style={{ background: h.nilai >= 70 ? '#dcfce7' : '#fee2e2', color: h.nilai >= 70 ? '#16a34a' : '#dc2626', padding: '6px 12px', borderRadius: 20, fontWeight: 800 }}>{h.nilai} • {h.nilai >= 70 ? 'Lulus' : 'Belum'}</span></div>)}</div>
        <div style={cardWhite}><b>PENDAFTAR TERBARU</b><p style={{ fontSize: 11, color: '#64748b' }}>Dari form Pendaftaran Peserta</p>{pendaftar.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada pendaftar. Tambah di menu Pendaftaran.</p> : pendaftar.slice(0, 5).map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span><b>{p.nama}</b><br /><span style={{ fontSize: 11, color: '#64748b' }}>{p.lowongan} • {p.desa}, {p.kecamatan}</span></span><span style={{ fontSize: 11, background: '#eef2ff', padding: '4px 8px', borderRadius: 20 }}>{p.pendidikan_terakhir}</span></div>)}</div>
        <div style={cardWhite}><b>TOP PERFORMING</b>{top.length === 0 ? <p style={{ fontSize: 12, color: '#64748b' }}>Belum ada hasil.</p> : top.map((h, i) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}><span>{i + 1}. {i === 0 ? '🏆' : '👤'} {h.nama}</span><b>{h.nilai}</b></div>)}<div style={{ background: 'linear-gradient(135deg,#fef3c7,#dbeafe)', padding: 12, borderRadius: 14, marginTop: 10, fontSize: 12 }}><b>🎯 Token Aktif Saat Ini</b><div style={{ fontSize: 16, fontWeight: 900, letterSpacing: 1 }}>{tokenAktif ? tokenAktif.kode : '—'}</div><div style={{ fontSize: 11, color: '#64748b' }}>{tokenAktif ? tokenAktif.nama_gelombang : 'Buat token di menu Kelola Token'}</div></div></div>
      </div>
      <div style={cardWhite}><b>SOAL TERBARU ({soal.length} Soal)</b><p style={{ fontSize: 11, color: '#64748b' }}>Dari menu Kelola Soal</p>{soal.slice(-3).map((s, i) => <div key={s.id} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><b>Soal {soal.length - 2 + i}:</b> {(s.pertanyaan || s.soal || '').slice(0, 90)}... <span style={{ background: '#dcfce7', padding: '2px 8px', borderRadius: 20, fontSize: 11 }}>Kunci {s.kunci_jawaban}</span></div>)}{soal.length === 0 && <p style={{ fontSize: 13 }}>Belum ada soal.</p>}</div>
    </div>
  )
}

// ============ PENDAFTARAN PESERTA - BARU ============
function PendaftaranPeserta() {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [search, setSearch] = useState('')
  const [form, setForm] = useState({ lowongan: '', nama: '', nik: '', kk: '', tempat_lahir: '', tanggal_lahir: '', jenis_kelamin: 'Laki-laki', agama: 'Islam', status_perkawinan: 'Belum Menikah', pendidikan_terakhir: 'SMA/SMK', provinsi: 'Jawa Timur', kabupaten: 'Gresik', kecamatan: '', desa: '', dusun: '', alamat_lengkap: '' })
  const load = () => supabase.from('pendaftaran_peserta').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const set = (k, v) => setForm({ ...form, [k]: v })
  const simpan = async (e) => { e.preventDefault(); if (!form.nama || !form.nik) return alert('Nama & NIK wajib diisi!'); const { error } = await supabase.from('pendaftaran_peserta').insert([form]); if (error) return alert('Gagal: ' + error.message); alert('Pendaftar berhasil ditambah!'); setShowForm(false); setForm({ lowongan: '', nama: '', nik: '', kk: '', tempat_lahir: '', tanggal_lahir: '', jenis_kelamin: 'Laki-laki', agama: 'Islam', status_perkawinan: 'Belum Menikah', pendidikan_terakhir: 'SMA/SMK', provinsi: 'Jawa Timur', kabupaten: 'Gresik', kecamatan: '', desa: '', dusun: '', alamat_lengkap: '' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus pendaftar ini?')) return; await supabase.from('pendaftaran_peserta').delete().eq('id', id); load() }
  const buatAkun = async (p) => { const { error } = await supabase.from('users').insert([{ username: p.nik, password: p.nik.slice(-6), nama: p.nama, role: 'peserta' }]); if (error) return alert('Gagal buat akun: ' + error.message); alert(`Akun dibuat! Login peserta: NIK ${p.nik} / Password ${p.nik.slice(-6)} (6 digit terakhir NIK)`) }
  const filtered = list.filter((p) => (p.nama || '').toLowerCase().includes(search.toLowerCase()) || (p.nik || '').includes(search) || (p.desa || '').toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>📝 Pendaftaran Peserta</h2><p style={{ fontSize: 12, color: '#64748b', margin: '4px 0 0' }}>Total pendaftar: <b>{list.length}</b> • Data lengkap sesuai KTP / KK</p></div><button onClick={() => setShowForm(!showForm)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 14, fontWeight: 800, cursor: 'pointer' }}>{showForm ? '✕ Tutup Form' : '+ Daftar Peserta Baru'}</button></div>
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 14 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL PENDAFTAR</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>LAKI-LAKI</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((x) => x.jenis_kelamin === 'Laki-laki').length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#ec4899,#f59e0b)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>PEREMPUAN</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((x) => x.jenis_kelamin === 'Perempuan').length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>DESA TERBANYAK</span><div style={{ fontSize: 16, fontWeight: 900 }}>{list[0]?.desa || '—'}</div></div>
      </div>
      {showForm && (
        <form onSubmit={simpan} style={{ ...cardWhite, marginTop: 14 }}>
          <h3 style={{ marginTop: 0 }}>Form Pendaftaran Peserta</h3>
          <div className="grid-form" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 14px' }}>
            <div><div style={label}>LOWONGAN *</div><select value={form.lowongan} onChange={(e) => set('lowongan', e.target.value)} style={input}><option value="">-- Pilih Lowongan --</option><option>Perangkat Desa - Kaur Keuangan</option><option>Perangkat Desa - Kaur Umum</option><option>Perangkat Desa - Kasi Pemerintahan</option><option>Perangkat Desa - Kasi Kesejahteraan</option><option>Perangkat Desa - Kasi Pelayanan</option><option>Staff Desa</option><option>Kepala Dusun</option></select></div>
            <div><div style={label}>NAMA LENGKAP *</div><input value={form.nama} onChange={(e) => set('nama', e.target.value)} style={input} placeholder="Sesuai KTP" /></div>
            <div><div style={label}>NIK * (16 DIGIT)</div><input value={form.nik} onChange={(e) => set('nik', e.target.value)} style={input} placeholder="3523..." maxLength={16} /></div>
            <div><div style={label}>NO. KK</div><input value={form.kk} onChange={(e) => set('kk', e.target.value)} style={input} placeholder="No Kartu Keluarga" /></div>
            <div><div style={label}>TEMPAT LAHIR</div><input value={form.tempat_lahir} onChange={(e) => set('tempat_lahir', e.target.value)} style={input} placeholder="Gresik" /></div>
            <div><div style={label}>TANGGAL LAHIR</div><input type="date" value={form.tanggal_lahir} onChange={(e) => set('tanggal_lahir', e.target.value)} style={input} /></div>
            <div><div style={label}>JENIS KELAMIN</div><select value={form.jenis_kelamin} onChange={(e) => set('jenis_kelamin', e.target.value)} style={input}><option>Laki-laki</option><option>Perempuan</option></select></div>
            <div><div style={label}>AGAMA</div><select value={form.agama} onChange={(e) => set('agama', e.target.value)} style={input}><option>Islam</option><option>Kristen Protestan</option><option>Kristen Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option></select></div>
            <div><div style={label}>STATUS PERKAWINAN</div><select value={form.status_perkawinan} onChange={(e) => set('status_perkawinan', e.target.value)} style={input}><option>Belum Menikah</option><option>Menikah</option><option>Cerai Hidup</option><option>Cerai Mati</option></select></div>
            <div><div style={label}>PENDIDIKAN TERAKHIR</div><select value={form.pendidikan_terakhir} onChange={(e) => set('pendidikan_terakhir', e.target.value)} style={input}><option>SMA/SMK</option><option>D3</option><option>S1</option><option>S2</option><option>MA</option><option>Pesantren</option></select></div>
            <div><div style={label}>PROVINSI</div><input value={form.provinsi} onChange={(e) => set('provinsi', e.target.value)} style={input} placeholder="Jawa Timur" /></div>
            <div><div style={label}>KABUPATEN</div><input value={form.kabupaten} onChange={(e) => set('kabupaten', e.target.value)} style={input} placeholder="Gresik" /></div>
            <div><div style={label}>KECAMATAN</div><input value={form.kecamatan} onChange={(e) => set('kecamatan', e.target.value)} style={input} placeholder="Kecamatan" /></div>
            <div><div style={label}>DESA</div><input value={form.desa} onChange={(e) => set('desa', e.target.value)} style={input} placeholder="Desa" /></div>
            <div><div style={label}>DUSUN</div><input value={form.dusun} onChange={(e) => set('dusun', e.target.value)} style={input} placeholder="Dusun" /></div>
            <div><div style={label}>ALAMAT LENGKAP</div><textarea value={form.alamat_lengkap} onChange={(e) => set('alamat_lengkap', e.target.value)} style={{ ...input, minHeight: 60 }} placeholder="Jalan, RT/RW, No Rumah" /></div>
          </div>
          <button style={{ width: '100%', marginTop: 14, background: '#2563eb', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800, cursor: 'pointer' }}>💾 Simpan Pendaftaran</button>
        </form>
      )}
      <div style={{ ...cardWhite, marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><b>Daftar Pendaftar</b><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Cari nama / NIK / desa..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: 240 }} /></div>
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((p) => (
            <div key={p.id} style={{ background: '#f8fafc', border: '1px solid #eef2ff', padding: 16, borderRadius: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><div><b style={{ fontSize: 15 }}>{p.nama}</b> <span style={{ fontSize: 11, background: '#eef2ff', padding: '3px 8px', borderRadius: 20 }}>{p.lowongan || '—'}</span><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>NIK: {p.nik} • KK: {p.kk || '—'} • {p.tempat_lahir}, {p.tanggal_lahir} • {p.jenis_kelamin} • {p.agama} • {p.status_perkawinan} • {p.pendidikan_terakhir}</div><div style={{ fontSize: 12, color: '#64748b' }}>📍 {p.dusun ? 'Dusun ' + p.dusun + ', ' : ''}Desa {p.desa}, Kec. {p.kecamatan}, Kab. {p.kabupaten}, {p.provinsi} • {p.alamat_lengkap}</div></div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}><button onClick={() => buatAkun(p)} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>+ Buat Akun Ujian</button><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>
            </div>
          ))}
          {filtered.length === 0 && <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada pendaftar. Klik + Daftar Peserta Baru.</p>}
        </div>
      </div>
    </div>
  )
}

// ============ KELOLA - VERSI MODERN MIRIP OVERVIEW ============
function KelolaToken() {
  const [list, setList] = useState([]); const [kode, setKode] = useState(''); const [gelombang, setGelombang] = useState('')
  const load = () => supabase.from('tokens').select('*').order('id', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const buat = async (e) => { e.preventDefault(); if (!kode.trim()) return alert('Kode token harus diisi!'); const { error } = await supabase.from('tokens').insert([{ kode: kode.trim().toUpperCase(), nama_gelombang: gelombang || 'Gelombang', aktif: true }]); if (error) return alert(error.message); alert('Token dibuat! Bagikan lewat WA / lisan saat ujian dimulai.'); setKode(''); setGelombang(''); load() }
  const toggle = async (t) => { await supabase.from('tokens').update({ aktif: !t.aktif }).eq('id', t.id); load() }
  const hapus = async (id) => { if (!confirm('Hapus token?')) return; await supabase.from('tokens').delete().eq('id', id); load() }
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>🔑 Kelola Token Ujian</h2><p style={{ fontSize: 12, color: '#64748b' }}>Token dibuat admin, tidak tampil di dashboard peserta. Bagikan saat ujian dimulai biar serempak.</p>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL TOKEN</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOKEN AKTIF</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((t) => t.aktif).length}</div><div style={{ fontSize: 11 }}>{list.find((t) => t.aktif)?.kode || '—'}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOKEN NONAKTIF</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((t) => !t.aktif).length}</div></div>
      </div>
      <form onSubmit={buat} style={{ ...cardWhite, marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10 }}><div><div style={label}>KODE TOKEN BARU</div><input value={kode} onChange={(e) => setKode(e.target.value)} style={input} placeholder="DESA-G2-2026" /></div><div><div style={label}>NAMA GELOMBANG</div><input value={gelombang} onChange={(e) => setGelombang(e.target.value)} style={input} placeholder="Gelombang 2 - Sesi Pagi" /></div><button style={{ background: '#2563eb', color: '#fff', border: 0, borderRadius: 14, padding: '0 20px', fontWeight: 800, marginTop: 16 }}>+ Buat Token</button></form>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{list.map((t) => <div key={t.id} style={{ ...cardWhite, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}><div><b style={{ fontSize: 16, letterSpacing: 1 }}>{t.kode}</b><div style={{ fontSize: 12, color: '#64748b' }}>{t.nama_gelombang} • {new Date(t.created_at).toLocaleDateString('id-ID')}</div></div><div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ background: t.aktif ? '#dcfce7' : '#fee2e2', color: t.aktif ? '#16a34a' : '#dc2626', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{t.aktif ? '🟢 Aktif' : '🔴 Nonaktif'}</span><button onClick={() => toggle(t)} style={{ background: '#eef2ff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>{t.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button onClick={() => hapus(t.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>)}{list.length === 0 && <p>Belum ada token.</p>}</div>
    </div>
  )
}
function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [showForm, setShowForm] = useState(false); const [search, setSearch] = useState(''); const [form, setForm] = useState({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const simpan = async (e) => { e.preventDefault(); if (!form.pertanyaan || !form.pilihan_a) return alert('Pertanyaan & Pilihan A wajib!'); const { error } = await supabase.from('soal').insert([form]); if (error) return alert(error.message); alert('Soal ditambah!'); setForm({ pertanyaan: '', pilihan_a: '', pilihan_b: '', pilihan_c: '', pilihan_d: '', pilihan_e: '', kunci_jawaban: 'A' }); setShowForm(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus soal?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  const filtered = list.filter((s) => (s.pertanyaan || s.soal || '').toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>📚 Kelola Soal</h2><p style={{ fontSize: 12, color: '#64748b' }}>Total {list.length} soal • Target 100 soal untuk ujian</p></div>{bisaEdit && <button onClick={() => setShowForm(!showForm)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 14, fontWeight: 800 }}>{showForm ? '✕ Tutup' : '+ Buat Soal Baru'}</button>}</div>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL SOAL</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.length} / 100</div><div style={{ height: 8, background: 'rgba(255,255,255,0.3)', borderRadius: 20, marginTop: 8 }}><div style={{ width: Math.min(100, list.length) + '%', height: '100%', background: '#fff', borderRadius: 20 }} /></div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>SOAL LENGKAP (A-E)</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((s) => s.pilihan_e).length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>KUNCI TERBANYAK</span><div style={{ fontSize: 26, fontWeight: 900 }}>{['A', 'B', 'C', 'D', 'E'].sort((a, b) => list.filter((s) => s.kunci_jawaban === b).length - list.filter((s) => s.kunci_jawaban === a).length)[0] || '—'}</div></div>
      </div>
      {bisaEdit && showForm && <form onSubmit={simpan} style={{ ...cardWhite, marginTop: 12 }}><div style={label}>PERTANYAAN</div><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 80 }} placeholder="Tulis soal di sini..." />{['a', 'b', 'c', 'd', 'e'].map((k) => <div key={k} style={{ marginTop: 8 }}><div style={label}>PILIHAN {k.toUpperCase()} {k === 'e' && '(Opsional)'}</div><input value={form['pilihan_' + k]} onChange={(e) => setForm({ ...form, ['pilihan_' + k]: e.target.value })} style={input} placeholder={'Pilihan ' + k.toUpperCase()} /></div>)}<div style={{ marginTop: 8 }}><div style={label}>KUNCI JAWABAN</div><select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option></select></div><button style={{ width: '100%', marginTop: 10, background: '#16a34a', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800 }}>💾 Simpan Soal</button></form>}
      <div style={{ ...cardWhite, marginTop: 12 }}><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Cari soal..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} /><div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{filtered.map((s, i) => <div key={s.id} style={{ background: '#f8fafc', padding: 14, borderRadius: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}><b>Soal {i + 1}</b><span style={{ background: '#dcfce7', padding: '4px 10px', borderRadius: 20, fontSize: 12 }}>Kunci: {s.kunci_jawaban}</span></div><p style={{ margin: '8px 0', fontSize: 14 }}>{s.pertanyaan || s.soal}</p><div style={{ fontSize: 12, color: '#64748b' }}>A. {s.pilihan_a} • B. {s.pilihan_b} • C. {s.pilihan_c} • D. {s.pilihan_d} {s.pilihan_e && `• E. ${s.pilihan_e}`}</div>{bisaEdit && <button onClick={() => hapus(s.id)} style={{ marginTop: 8, background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🗑 Hapus Soal</button>}</div>)}{filtered.length === 0 && <p>Belum ada soal.</p>}</div></div>
    </div>
  )
}
function KelolaUser() {
  const [list, setList] = useState([]); const [search, setSearch] = useState(''); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); if (!form.username || !form.password || !form.nama) return alert('Lengkapi!'); const { error } = await supabase.from('users').insert([form]); if (error) return alert(error.message); alert('User ditambah!'); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus user?')) return; await supabase.from('users').delete().eq('id', id); load() }
  const filtered = list.filter((p) => (p.nama || '').toLowerCase().includes(search.toLowerCase()) || (p.username || '').includes(search))
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>👥 Kelola User & Akun Login</h2><p style={{ fontSize: 12, color: '#64748b' }}>Akun untuk login Admin / Panitia / Peserta. Peserta dari Pendaftaran bisa dibuatkan akun di menu Pendaftaran.</p>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL USER</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>PESERTA</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((x) => x.role === 'peserta').length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>PANITIA + ADMIN</span><div style={{ fontSize: 26, fontWeight: 900 }}>{list.filter((x) => x.role !== 'peserta').length}</div></div>
      </div>
      <form onSubmit={tambah} style={{ ...cardWhite, marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }} className="grid-form"><div><div style={label}>NAMA</div><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} placeholder="Nama Lengkap" /></div><div><div style={label}>USERNAME / NIK</div><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} placeholder="Username / NIK" /></div><div><div style={label}>PASSWORD</div><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} placeholder="Password" /></div><div><div style={label}>ROLE</div><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select></div><button style={{ gridColumn: 'span 2', background: '#2563eb', color: '#fff', border: 0, padding: 13, borderRadius: 14, fontWeight: 800, marginTop: 6 }}>+ Tambah User</button></form>
      <div style={{ ...cardWhite, marginTop: 12 }}><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Cari nama / username..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} /><div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{filtered.map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: 14, borderRadius: 14, flexWrap: 'wrap', gap: 8 }}><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><div style={{ width: 40, height: 40, background: p.role === 'admin' ? '#0f172a' : p.role === 'panitia' ? '#fef3c7' : '#dcfce7', color: p.role === 'admin' ? '#fff' : '#333', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{p.nama?.[0] || '?'}</div><div><b>{p.nama}</b><div style={{ fontSize: 12, color: '#64748b' }}>{p.username} • Password: {p.password}</div></div></div><div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ background: p.role === 'admin' ? '#0f172a' : p.role === 'panitia' ? '#fef3c7' : '#dcfce7', color: p.role === 'admin' ? '#fff' : '#333', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{p.role}</span><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>)}</div></div>
    </div>
  )
}
function HasilUjian() {
  const [hasil, setHasil] = useState([]); const [search, setSearch] = useState(''); const [filter, setFilter] = useState('Semua')
  useEffect(() => { supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])) }, [])
  const lulus = hasil.filter((h) => h.nilai >= 70).length
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const filtered = hasil.filter((h) => (filter === 'Semua' || (filter === 'Lulus' ? h.nilai >= 70 : h.nilai < 70)) && (h.nama || '').toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>📊 Hasil Ujian</h2><p style={{ fontSize: 12, color: '#64748b' }}>Hasil muncul otomatis setelah peserta klik Selesai Ujian.</p>
      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL UJIAN</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>LULUS (≥70)</span><div style={{ fontSize: 26, fontWeight: 900 }}>{lulus}</div><div style={{ fontSize: 11 }}>{hasil.length ? Math.round((lulus / hasil.length) * 100) : 0}% lulus</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>RATA-RATA NILAI</span><div style={{ fontSize: 26, fontWeight: 900 }}>{avg}</div></div>
      </div>
      <div style={{ ...cardWhite, marginTop: 12 }}><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Cari nama peserta..." style={{ flex: 1, minWidth: 180, padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0' }} /><button onClick={() => setFilter('Semua')} style={{ padding: '10px 14px', borderRadius: 20, border: 0, background: filter === 'Semua' ? '#0f172a' : '#f1f5f9', color: filter === 'Semua' ? '#fff' : '#333' }}>Semua</button><button onClick={() => setFilter('Lulus')} style={{ padding: '10px 14px', borderRadius: 20, border: 0, background: filter === 'Lulus' ? '#16a34a' : '#f1f5f9', color: filter === 'Lulus' ? '#fff' : '#333' }}>Lulus</button><button onClick={() => setFilter('Belum')} style={{ padding: '10px 14px', borderRadius: 20, border: 0, background: filter === 'Belum' ? '#ef4444' : '#f1f5f9', color: filter === 'Belum' ? '#fff' : '#333' }}>Belum Lulus</button></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>{filtered.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: 14, borderRadius: 14, flexWrap: 'wrap', gap: 8 }}><div><b>{h.nama}</b><div style={{ fontSize: 12, color: '#64748b' }}>NIK: {h.username} • {h.benar}/{h.total_soal} benar • {new Date(h.created_at).toLocaleString('id-ID')}</div><div style={{ height: 8, background: '#e2e8f0', borderRadius: 20, marginTop: 6, width: 180 }}><div style={{ width: h.nilai + '%', height: '100%', background: h.nilai >= 70 ? '#16a34a' : '#ef4444', borderRadius: 20 }} /></div></div><div style={{ textAlign: 'right' }}><div style={{ fontSize: 22, fontWeight: 900, color: h.nilai >= 70 ? '#16a34a' : '#dc2626' }}>{h.nilai}</div><span style={{ background: h.nilai >= 70 ? '#dcfce7' : '#fee2e2', color: h.nilai >= 70 ? '#16a34a' : '#dc2626', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{h.nilai >= 70 ? '✅ Lulus' : '❌ Belum Lulus'}</span></div></div>)}{filtered.length === 0 && <p>Belum ada hasil ujian.</p>}</div></div>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>OVERVIEW</h2><span style={{ background: '#fff', padding: '8px 12px', borderRadius: 12, fontSize: 12 }}>Hi, {user.nama} 👋</span></div>
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 12 }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>TOTAL TESTS</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length}</div></div>
        <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>BEST SCORE</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length ? Math.max(...hasil.map((h) => h.nilai)) : 0}%</div></div>
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>AVERAGE</span><div style={{ fontSize: 26, fontWeight: 900 }}>{hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0}%</div></div>
        <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>STATUS</span><div style={{ fontSize: 18, fontWeight: 900 }}>{nilaiTerakhir >= 70 ? '✅ LULUS' : '⏳ BELUM'}</div><div style={{ fontSize: 11 }}>Terakhir: {nilaiTerakhir}%</div></div>
      </div>
      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 12, marginTop: 12 }}>
        <div style={cardWhite}><b>MY RESULTS</b>{hasil.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada ujian. Klik Start Exam untuk mulai.</p> : hasil.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{new Date(h.created_at).toLocaleDateString('id-ID')} • {h.benar}/{h.total_soal} benar</span><b>{h.nilai} • {h.nilai >= 70 ? 'Lulus' : 'Belum'}</b></div>)}<button onClick={() => setShowToken(true)} style={{ width: '100%', marginTop: 14, background: '#2563eb', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800 }}>▶ Start New Exam</button></div>
        <div style={cardWhite}><b>INFO UJIAN</b><p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>📢 Token hanya dibagikan panitia saat ujian dimulai.<br />📅 CAT Desa — 100 Soal • 120 Menit<br />📍 Pastikan NIK & koneksi stabil.</p></div>
      </div>
      {showToken && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}><form onSubmit={masukUjian} style={{ background: '#fff', padding: 24, borderRadius: 20, width: '100%', maxWidth: 420 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>🔑 Masuk Ujian</h3><button type="button" onClick={() => setShowToken(false)}>✕</button></div><p style={{ fontSize: 13, color: '#64748b' }}>Token dari panitia, biar serempak.</p><label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label><input value={nik} onChange={(e) => setNik(e.target.value)} style={input} /><label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN</label><input value={token} onChange={(e) => setToken(e.target.value)} style={{ ...input, textTransform: 'uppercase' }} placeholder="Ketik token..." /><button disabled={loading} style={{ width: '100%', background: '#2563eb', color: '#fff', border: 0, padding: 12, borderRadius: 12, fontWeight: 800 }}>{loading ? 'Memeriksa...' : 'Masuk Ujian →'}</button></form></div>}
    </LayoutDark>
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
  if (selesai) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai: {nilai}</h1><button onClick={doLogout} style={{ padding: '12px 20px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 10 }}>Keluar</button></div>
  const s = soal[current]; const menit = Math.floor(sisaDetik / 60); const detik = sisaDetik % 60
  const opsi = [{ key: 'A', text: s.pilihan_a }, { key: 'B', text: s.pilihan_b }, { key: 'C', text: s.pilihan_c }, { key: 'D', text: s.pilihan_d }, { key: 'E', text: s.pilihan_e }].filter(o => o.text)
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/ujian', icon: '📝', label: 'Mulai Ujian' }]
  return (<LayoutDark menus={menus} user={user} activePath="/ujian" title="STUDENT DASHBOARD" subtitle="CAT Desa • Peserta"><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><b>Soal {current + 1} dari {soal.length} • Dijawab {Object.keys(jawaban).length}</b><span style={{ background: '#fee2e2', padding: '8px 14px', borderRadius: 20, fontWeight: 800 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span></div><div style={{ ...cardWhite, marginTop: 12 }}><h3 style={{ lineHeight: 1.6 }}>{s.pertanyaan || s.soal}</h3>{opsi.map((o) => <label key={o.key} style={{ display: 'block', border: jawaban[s.id] === o.key ? '2px solid #2563eb' : '1px solid #e2e8f0', padding: 14, borderRadius: 14, marginTop: 10, cursor: 'pointer', background: jawaban[s.id] === o.key ? '#eff6ff' : '#fff' }}><input type="radio" checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}</label>)}<div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, gap: 10 }}><button disabled={current === 0} onClick={() => setCurrent(current - 1)} style={{ padding: '12px 18px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff' }}>← Sebelumnya</button>{current < soal.length - 1 ? <button onClick={() => setCurrent(current + 1)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 700 }}>Berikutnya →</button> : <button onClick={handleSelesai} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 700 }}>Selesai ✓</button>}</div></div></LayoutDark>)
}

function Admin() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/admin-soal') setTab('soal'); else if (loc.pathname === '/admin-user') setTab('user'); else if (loc.pathname === '/admin-token') setTab('token'); else if (loc.pathname === '/admin-pantau') setTab('pantau'); else if (loc.pathname === '/admin-daftar') setTab('daftar'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/admin', icon: '🏠', label: 'Overview' }, { path: '/admin-daftar', icon: '📝', label: 'Pendaftaran' }, { path: '/admin-user', icon: '👥', label: 'Kelola User' }, { path: '/admin-pantau', icon: '📊', label: 'Hasil Ujian' }, { path: '/admin-soal', icon: '📚', label: 'Kelola Soal' }, { path: '/admin-token', icon: '🔑', label: 'Kelola Token' }]
  return (<LayoutDark menus={menus} user={user} activePath={loc.pathname} title="ADMIN DASHBOARD" subtitle="CAT Desa • Admin">{tab === 'overview' && <AdminDashboard />}{tab === 'daftar' && <PendaftaranPeserta />}{tab === 'soal' && <KelolaSoal bisaEdit={true} />}{tab === 'user' && <KelolaUser />}{tab === 'token' && <KelolaToken />}{tab === 'pantau' && <HasilUjian />}</LayoutDark>)
}
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/panitia-token') setTab('token'); else if (loc.pathname === '/panitia-soal') setTab('soal'); else if (loc.pathname === '/panitia-daftar') setTab('daftar'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/panitia', icon: '🏠', label: 'Overview' }, { path: '/panitia-daftar', icon: '📝', label: 'Pendaftaran' }, { path: '/panitia', icon: '📊', label: 'Hasil Ujian' }, { path: '/panitia-token', icon: '🔑', label: 'Kelola Token' }, { path: '/panitia-soal', icon: '📚', label: 'Lihat Soal' }]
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