import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@supabase/supabase-js'
import LandingLogin from './pages/LandingLogin'
import LandingPage from './pages/LandingPage'
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
const doLogout = () => { localStorage.clear(); sessionStorage.clear(); window.location.replace('/?logout=' + Date.now()) }
const getUser = () => { try { return JSON.parse(localStorage.getItem('cat_user') || 'null') } catch { return null } }
function RequireRole({ role, children }) { const u = getUser(); if (!u) return <Navigate to="/login" replace />; const r = (u.role || 'peserta').toLowerCase(); if (r !== role) { if (r === 'admin') return <Navigate to="/admin" replace />; if (r === 'panitia') return <Navigate to="/panitia" replace />; return <Navigate to="/dashboard" replace /> } return children }
function getDeviceId() { let id = localStorage.getItem('cat_device_id'); if (!id) { const fp = [navigator.userAgent || '', screen.width + 'x' + screen.height, navigator.language || ''].join('|'); let h = 0; for (let i = 0; i < fp.length; i++) h = ((h << 5) - h + fp.charCodeAt(i)) | 0; id = 'DEV-' + Math.abs(h).toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase(); localStorage.setItem('cat_device_id', id) } return id }
const buatKodeToken = (n) => { const b = (n || 'PESERTA').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) || 'PESERTA'; return b + '-' + Math.random().toString(36).slice(2, 6).toUpperCase() }
const input = { width: '100%', padding: 12, border: '1px solid #e2e8f0', borderRadius: 12, margin: '4px 0 0', boxSizing: 'border-box', fontSize: 14, background: '#f8fafc' }
const label = { fontSize: 11, fontWeight: 800, color: '#475569' }
const card = { background: '#fff', padding: 18, borderRadius: 20, boxShadow: '0 4px 20px rgba(15,23,42,0.05)' }
const sel = { padding: '10px 12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontSize: 13 }
const norm = (s) => ({ ...s, pertanyaan: s.pertanyaan || s.soal || '', kategori: s.kategori || 'Umum', opsi_a: s.opsi_a || s.pilihan_a || s.a || '', opsi_b: s.opsi_b || s.pilihan_b || s.b || '', opsi_c: s.opsi_c || s.pilihan_c || s.c || '', opsi_d: s.opsi_d || s.pilihan_d || s.d || '', opsi_e: s.opsi_e || s.pilihan_e || s.e || '', kunci_jawaban: s.kunci_jawaban || s.kunci || s.jawaban_benar || 'A' })
function Pag({ page, total, on }) { if (total <= 1) return null; return <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 14 }}><button disabled={page === 1} onClick={() => on(page - 1)} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff' }}>← Prev</button><span style={{ fontSize: 13 }}>Halaman <b>{page}</b> dari <b>{total}</b></span><button disabled={page === total} onClick={() => on(page + 1)} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff' }}>Next →</button></div> }
function csv(fn, rows) { if (!rows.length) return alert('Tidak ada data!'); const h = Object.keys(rows[0]).join(','); const b = rows.map((r) => Object.values(r).map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'); const bl = new Blob([h + '\n' + b], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = fn; a.click() }
async function getGel() { const { data } = await supabase.from('gelombang').select('*').order('id', { ascending: false }).limit(1).maybeSingle(); return data }
function isBuka(g) { if (!g) return false; if (g.status === 'berjalan') return true; if (g.status === 'selesai') return false; if (g.jadwal_mulai && g.jadwal_selesai) { const n = new Date(); return n >= new Date(g.jadwal_mulai) && n <= new Date(g.jadwal_selesai) } return false }
// RANKING: per Lowongan+Desa, nilai sama = SERI rank sama, tanpa passing grade
function rankingPerGrup(list) { const G = {}; list.forEach((h) => { const k = (h.lowongan || '-') + ' || ' + (h.desa || '-'); if (!G[k]) G[k] = []; G[k].push(h) }); Object.keys(G).forEach((k) => { const a = G[k].sort((x, y) => y.nilai - x.nilai); let r = 0, prev = null; a.forEach((h, i) => { if (h.nilai !== prev) { r = i + 1; prev = h.nilai } h._rank = r; h._total = a.length; h._key = k; h._win = r === 1 }) }); return G }
function Layout({ menus, children, user, active, title, sub, hideNav }) {
  const nav = useNavigate(); const loc = useLocation(); const act = (p) => loc.pathname === p || active === p
  const go = (p) => { if (loc.pathname === '/ujian' && p !== '/ujian' && !confirm('Lagi ujian. Keluar? Jawaban tersimpan, timer tetap jalan.')) return; nav(p) }
  return <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter',system-ui", display: 'flex' }}>
    <aside className="sd" style={{ width: 240, minWidth: 240, background: 'linear-gradient(180deg,#0f172a,#312e81)', color: '#fff', padding: '18px 14px', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: 10, padding: '0 8px 18px' }}><div style={{ width: 42, height: 42, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🎓</div><div><div style={{ fontWeight: 900, fontSize: 14 }}>{title}</div><div style={{ fontSize: 10, color: '#94a3b8' }}>{sub}</div></div></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{menus.map((m) => <button key={m.path + m.label} onClick={() => go(m.path)} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: act(m.path) ? '#2563eb' : 'transparent', color: '#fff', fontWeight: act(m.path) ? 700 : 500, cursor: 'pointer', fontSize: 13 }}>{m.icon} {m.label}</button>)}<button onClick={doLogout} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 12, border: 0, background: 'transparent', color: '#fca5a5', cursor: 'pointer', fontSize: 13 }}>🚪 Logout</button></div>
      <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.08)', padding: 14, borderRadius: 16 }}><b style={{ fontSize: 13 }}>{user?.nama}</b><div style={{ fontSize: 10, color: '#94a3b8' }}>{user?.role} • {user?.username}</div></div>
    </aside>
    <div style={{ flex: 1, minWidth: 0, paddingBottom: hideNav ? 20 : 90 }}><div className="hm" style={{ background: '#fff', padding: '12px 16px', display: 'none', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 20 }}><b>{title}</b><button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Keluar</button></div><div style={{ maxWidth: 1250, margin: '0 auto', padding: '16px 16px 0' }}>{children}</div></div>
    {!hideNav && <nav className="bn" style={{ display: 'none', position: 'fixed', bottom: 12, left: 12, right: 12, background: '#0f172a', borderRadius: 24, padding: 8, zIndex: 30, justifyContent: 'space-around' }}>{menus.slice(0, 5).map((m) => <button key={m.path + m.label} onClick={() => go(m.path)} style={{ flex: 1, background: act(m.path) ? '#2563eb' : 'rgba(255,255,255,0.08)', color: '#fff', border: 0, borderRadius: 18, padding: '10px 2px', cursor: 'pointer' }}>{m.icon}<div style={{ fontSize: 10 }}>{m.label}</div></button>)}</nav>}
    <style>{`@media(max-width:768px){.sd{display:none!important}.hm{display:flex!important}.bn{display:flex!important}.g5,.g4,.g3,.g2,.gu,.gf{grid-template-columns:1fr!important}}`}</style>
  </div>
}
function Filter({ f, setF, data, onReset }) { const u = (k) => [...new Set(data.map((d) => d[k]).filter(Boolean))].sort(); return <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>{['provinsi', 'kabupaten', 'kecamatan', 'desa', 'lowongan'].map((k) => <select key={k} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} style={sel}><option value="">Semua {k}</option>{u(k).map((v) => <option key={v} value={v}>{v}</option>)}</select>)}<select value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value })} style={{ ...sel, fontWeight: 700 }}><option value="nilai_desc">Nilai Tertinggi ↓</option><option value="nilai_asc">Nilai Terendah ↑</option><option value="nama_asc">Nama A-Z</option><option value="baru">Terbaru</option></select><button onClick={onReset} style={{ padding: '10px 14px', borderRadius: 12, border: 0, background: '#fee2e2', color: '#dc2626', fontWeight: 700 }}>Reset</button></div> }

function DashboardAdmin() {
  const [users, setUsers] = useState([]); const [hasil, setHasil] = useState([]); const [soal, setSoal] = useState([]); const [pend, setPend] = useState([]); const [toks, setToks] = useState([]); const [gel, setGel] = useState(null)
  useEffect(() => { supabase.from('users').select('*').then(({ data }) => setUsers(data || [])); supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])); supabase.from('soal').select('*').then(({ data }) => setSoal((data || []).map(norm))); supabase.from('pendaftaran_peserta').select('*').order('created_at', { ascending: false }).then(({ data }) => setPend(data || [])); supabase.from('tokens').select('*').then(({ data }) => setToks(data || [])); getGel().then(setGel) }, [])
  const byNik = useMemo(() => { const m = {}; pend.forEach((p) => { m[p.nik] = p }); return m }, [pend])
  const gab = useMemo(() => hasil.map((h) => ({ ...h, ...(byNik[h.username] || {}) })), [hasil, byNik])
  const groups = useMemo(() => rankingPerGrup([...gab]), [gab])
  const win = useMemo(() => { const a = []; Object.values(groups).forEach((g) => g.filter((x) => x._rank === 1).forEach((x) => a.push(x))); return a.sort((x, y) => y.nilai - x.nilai).slice(0, 5) }, [groups])
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const topNilai = hasil.length ? hasil.reduce((m, h) => Math.max(m, h.nilai), 0) : 0
  const lagi = toks.filter((t) => t.device_id && !t.dipakai).length
  return <div><h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>OVERVIEW</h2><p style={{ fontSize: 12, color: '#64748b' }}>Pendaftar: <b>{pend.length}</b> • Soal: <b>{soal.length}</b> • Gelombang: <b>{gel?.nama} • {gel?.status}</b> • Grup: <b>{Object.keys(groups).length}</b> • {isBuka(gel) ? '🟢 BISA MASUK' : '🔴 BELUM BUKA'}</p>
    <div className="g5" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12, marginTop: 14 }}>{[['TOTAL PENDAFTAR', pend.length, 'linear-gradient(135deg,#2563eb,#06b6d4)'], ['LAGI UJIAN', lagi, 'linear-gradient(135deg,#f59e0b,#f97316)'], ['SUDAH SELESAI', hasil.length, 'linear-gradient(135deg,#16a34a,#22c55e)'], ['🏆 NILAI TERTINGGI', topNilai, 'linear-gradient(135deg,#f59e0b,#f97316)'], ['RATA-RATA', avg, 'linear-gradient(135deg,#7c3aed,#a855f7)']].map(([l, v, g]) => <div key={l} style={{ background: g, color: '#fff', padding: 16, borderRadius: 20 }}><span style={{ fontSize: 11 }}>{l}</span><div style={{ fontSize: 28, fontWeight: 900 }}>{v}</div></div>)}</div>
    <div className="g3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 320px', gap: 12, marginTop: 12 }}>
      <div style={card}><b>🏆 PEMENANG PER GRUP</b>{win.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada hasil.</p> : win.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span><b>🏆 {h.nama}</b><br /><span style={{ fontSize: 11, color: '#64748b' }}>{h.lowongan} • Desa {h.desa} • #{h._rank} dari {h._total}</span></span><b style={{ fontSize: 18, color: '#f59e0b' }}>{h.nilai}</b></div>)}</div>
      <div style={card}><b>PENDAFTAR TERBARU</b>{pend.slice(0, 5).map((p) => <div key={p.id} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><b>{p.nama}</b><div style={{ fontSize: 11, color: '#64748b' }}>{p.lowongan} • {p.desa}, {p.kecamatan}</div></div>)}</div>
      <div style={card}><b>🎯 GELOMBANG AKTIF</b><div style={{ background: '#fef3c7', padding: 12, borderRadius: 14, marginTop: 10, fontSize: 12 }}><b>{gel?.nama || '—'}</b><div>{gel?.jadwal_mulai ? new Date(gel.jadwal_mulai).toLocaleString('id-ID') : 'Belum diatur'} → {gel?.jadwal_selesai ? new Date(gel.jadwal_selesai).toLocaleString('id-ID') : '—'}</div><div>Status: <b>{gel?.status}</b></div></div><p style={{ fontSize: 12, color: '#64748b' }}>Ranking per Desa+Lowongan. Nilai sama = SERI.</p></div>
    </div></div>
}

function Pendaftaran() {
  const [list, setList] = useState([]); const [show, setShow] = useState(false); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [f, setF] = useState({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'baru' })
  const [form, setForm] = useState({ lowongan: '', nama: '', nik: '', kk: '', tempat_lahir: '', tanggal_lahir: '', jenis_kelamin: 'Laki-laki', agama: 'Islam', status_perkawinan: 'Belum Menikah', pendidikan_terakhir: 'SMA/SMK', provinsi: 'Jawa Timur', kabupaten: 'Gresik', kecamatan: '', desa: '', dusun: '', alamat_lengkap: '', no_hp: '', email: '' })
  const load = () => supabase.from('pendaftaran_peserta').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const set = (k, v) => setForm({ ...form, [k]: v })
  const filtered = useMemo(() => { let d = list.filter((p) => (!f.provinsi || p.provinsi === f.provinsi) && (!f.kabupaten || p.kabupaten === f.kabupaten) && (!f.kecamatan || p.kecamatan === f.kecamatan) && (!f.desa || p.desa === f.desa) && (!f.lowongan || p.lowongan === f.lowongan) && ((p.nama || '').toLowerCase().includes(search.toLowerCase()) || (p.nik || '').includes(search))); if (f.sort === 'nama_asc') d.sort((a, b) => (a.nama || '').localeCompare(b.nama || '')); return d }, [list, f, search])
  const pp = 10, tp = Math.ceil(filtered.length / pp), paged = filtered.slice((page - 1) * pp, page * pp)
  const simpan = async (e) => { e.preventDefault(); if (!form.nama || !form.nik) return alert('Nama & NIK wajib!'); const { error } = await supabase.from('pendaftaran_peserta').insert([form]); if (error) return alert(error.message); alert('Ditambah!'); setShow(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus?')) return; await supabase.from('pendaftaran_peserta').delete().eq('id', id); load() }
  const akun = async (p) => { const { error } = await supabase.from('users').insert([{ username: p.nik, password: p.nik.slice(-6), nama: p.nama, role: 'peserta' }]); if (error) return alert(error.message); alert(`Akun: ${p.nik} / ${p.nik.slice(-6)}`) }
  const token1 = async (p) => { const { data: cek } = await supabase.from('tokens').select('*').eq('username', p.nik).maybeSingle(); if (cek) return alert(`Sudah ada: ${cek.kode}`); const kode = buatKodeToken(p.nama); const { error } = await supabase.from('tokens').insert([{ kode, nama_gelombang: 'Gelombang 1', aktif: true, username: p.nik, nama_peserta: p.nama, device_id: null, dipakai: false }]); if (error) return alert(error.message); alert(`Token ${p.nama}: ${kode}`) }
  const low = ['Perangkat Desa - Kaur Keuangan', 'Perangkat Desa - Kaur Umum', 'Perangkat Desa - Kasi Pemerintahan', 'Perangkat Desa - Kasi Kesejahteraan', 'Perangkat Desa - Kasi Pelayanan', 'Staff Desa', 'Kepala Dusun']
  return <div><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><h2 style={{ margin: 0 }}>📝 Pendaftaran Peserta</h2><p style={{ fontSize: 12, color: '#64748b' }}>Total: <b>{list.length}</b> • Tampil: <b>{filtered.length}</b></p></div><div style={{ display: 'flex', gap: 8 }}><button onClick={() => csv('pendaftaran.csv', filtered)} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '11px 16px', borderRadius: 12, fontWeight: 700 }}>⬇ CSV</button><button onClick={() => setShow(!show)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '11px 16px', borderRadius: 12, fontWeight: 800 }}>{show ? '✕ Tutup' : '+ Daftar Baru'}</button></div></div>
    {show && <form onSubmit={simpan} style={{ ...card, marginTop: 14 }}><h3 style={{ marginTop: 0 }}>Form Pendaftaran</h3><div className="gf" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 14px' }}>
      <div><div style={label}>LOWONGAN *</div><select value={form.lowongan} onChange={(e) => set('lowongan', e.target.value)} style={input}><option value="">-- Pilih --</option>{low.map((x) => <option key={x}>{x}</option>)}</select></div>
      <div><div style={label}>NAMA *</div><input value={form.nama} onChange={(e) => set('nama', e.target.value)} style={input} /></div>
      <div><div style={label}>NIK *</div><input value={form.nik} onChange={(e) => set('nik', e.target.value)} style={input} maxLength={16} /></div>
      <div><div style={label}>NO KK</div><input value={form.kk} onChange={(e) => set('kk', e.target.value)} style={input} /></div>
      <div><div style={label}>NO HP *</div><input value={form.no_hp} onChange={(e) => set('no_hp', e.target.value)} style={input} /></div>
      <div><div style={label}>EMAIL</div><input value={form.email} onChange={(e) => set('email', e.target.value)} style={input} /></div>
      <div><div style={label}>TEMPAT LAHIR</div><input value={form.tempat_lahir} onChange={(e) => set('tempat_lahir', e.target.value)} style={input} /></div>
      <div><div style={label}>TGL LAHIR</div><input type="date" value={form.tanggal_lahir} onChange={(e) => set('tanggal_lahir', e.target.value)} style={input} /></div>
      <div><div style={label}>JENIS KELAMIN</div><select value={form.jenis_kelamin} onChange={(e) => set('jenis_kelamin', e.target.value)} style={input}><option>Laki-laki</option><option>Perempuan</option></select></div>
      <div><div style={label}>AGAMA</div><select value={form.agama} onChange={(e) => set('agama', e.target.value)} style={input}><option>Islam</option><option>Kristen Protestan</option><option>Kristen Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option></select></div>
      <div><div style={label}>STATUS</div><select value={form.status_perkawinan} onChange={(e) => set('status_perkawinan', e.target.value)} style={input}><option>Belum Menikah</option><option>Menikah</option><option>Cerai Hidup</option><option>Cerai Mati</option></select></div>
      <div><div style={label}>PENDIDIKAN</div><select value={form.pendidikan_terakhir} onChange={(e) => set('pendidikan_terakhir', e.target.value)} style={input}><option>SMA/SMK</option><option>D3</option><option>S1</option><option>S2</option><option>MA</option></select></div>
      <div><div style={label}>PROVINSI</div><input value={form.provinsi} onChange={(e) => set('provinsi', e.target.value)} style={input} /></div>
      <div><div style={label}>KABUPATEN</div><input value={form.kabupaten} onChange={(e) => set('kabupaten', e.target.value)} style={input} /></div>
      <div><div style={label}>KECAMATAN</div><input value={form.kecamatan} onChange={(e) => set('kecamatan', e.target.value)} style={input} /></div>
      <div><div style={label}>DESA</div><input value={form.desa} onChange={(e) => set('desa', e.target.value)} style={input} /></div>
      <div><div style={label}>DUSUN</div><input value={form.dusun} onChange={(e) => set('dusun', e.target.value)} style={input} /></div>
      <div><div style={label}>ALAMAT</div><textarea value={form.alamat_lengkap} onChange={(e) => set('alamat_lengkap', e.target.value)} style={{ ...input, minHeight: 60 }} /></div>
    </div><button style={{ width: '100%', marginTop: 14, background: '#2563eb', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800 }}>💾 Simpan</button></form>}
    <div style={{ ...card, marginTop: 14 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama / NIK / desa..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} /><Filter f={f} setF={(x) => { setF(x); setPage(1) }} data={list} onReset={() => { setF({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'baru' }); setSearch(''); setPage(1) }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>{paged.map((p) => <div key={p.id} style={{ background: '#f8fafc', padding: 16, borderRadius: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><div><b>{p.nama}</b> <span style={{ fontSize: 11, background: '#eef2ff', padding: '3px 8px', borderRadius: 20 }}>{p.lowongan}</span><div style={{ fontSize: 12, color: '#64748b' }}>NIK: {p.nik} • {p.pendidikan_terakhir} • 📱 {p.no_hp} • 📍 {p.desa}, {p.kecamatan}</div></div><div style={{ display: 'flex', gap: 6 }}><button onClick={() => akun(p)} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>+ Akun</button><button onClick={() => token1(p)} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🔑 Token</button><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div></div>)}</div><Pag page={page} total={tp} on={setPage} /></div></div>
}

function KelolaUser() {
  const [list, setList] = useState([]); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [form, setForm] = useState({ username: '', password: '', nama: '', role: 'peserta' })
  const load = () => supabase.from('users').select('*').order('id').then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const tambah = async (e) => { e.preventDefault(); const { error } = await supabase.from('users').insert([form]); if (error) return alert(error.message); setForm({ username: '', password: '', nama: '', role: 'peserta' }); load() }
  const hapus = async (id) => { if (!confirm('Hapus?')) return; await supabase.from('users').delete().eq('id', id); load() }
  const fil = list.filter((p) => (p.nama || '').toLowerCase().includes(search.toLowerCase()) || (p.username || '').includes(search)); const tp = Math.ceil(fil.length / 10); const paged = fil.slice((page - 1) * 10, page * 10)
  return <div><h2 style={{ margin: 0 }}>👥 Kelola User</h2><form onSubmit={tambah} style={{ ...card, marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }} className="gf"><div><div style={label}>NAMA</div><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} style={input} /></div><div><div style={label}>USERNAME / NIK</div><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={input} /></div><div><div style={label}>PASSWORD</div><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={input} /></div><div><div style={label}>ROLE</div><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={input}><option value="peserta">Peserta</option><option value="panitia">Panitia</option><option value="admin">Admin</option></select></div><button style={{ gridColumn: 'span 2', background: '#2563eb', color: '#fff', border: 0, padding: 13, borderRadius: 14, fontWeight: 800 }}>+ Tambah</button></form>
    <div style={{ ...card, marginTop: 12 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} />{paged.map((p) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: 14, borderRadius: 14, marginTop: 10 }}><div><b>{p.nama}</b><div style={{ fontSize: 12, color: '#64748b' }}>{p.username} • {p.password}</div></div><div style={{ display: 'flex', gap: 6 }}><span style={{ background: '#eef2ff', padding: '6px 12px', borderRadius: 20, fontSize: 12 }}>{p.role}</span><button onClick={() => hapus(p.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>)}<Pag page={page} total={tp} on={setPage} /></div></div>
}

function HasilUjian() {
  const [hasil, setHasil] = useState([]); const [pend, setPend] = useState([]); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [f, setF] = useState({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'nilai_desc' })
  useEffect(() => { supabase.from('hasil_ujian').select('*').order('created_at', { ascending: false }).then(({ data }) => setHasil(data || [])); supabase.from('pendaftaran_peserta').select('*').then(({ data }) => setPend(data || [])) }, [])
  const byNik = useMemo(() => { const m = {}; pend.forEach((p) => { m[p.nik] = p }); return m }, [pend])
  const gab = useMemo(() => hasil.map((h) => ({ ...h, ...(byNik[h.username] || {}) })), [hasil, byNik])
  const groups = useMemo(() => rankingPerGrup([...gab]), [gab])
  const daftar = useMemo(() => Object.keys(groups).sort(), [groups])
  const pemenang = useMemo(() => daftar.map((k) => { const a = groups[k]; const w = a.filter((x) => x._rank === 1); return { k, low: a[0]?.lowongan || '-', desa: a[0]?.desa || '-', kec: a[0]?.kecamatan || '-', total: a.length, w, seri: w.length > 1 } }), [groups, daftar])
  const fil = useMemo(() => { let d = gab.filter((h) => (!f.provinsi || h.provinsi === f.provinsi) && (!f.kabupaten || h.kabupaten === f.kabupaten) && (!f.kecamatan || h.kecamatan === f.kecamatan) && (!f.desa || h.desa === f.desa) && (!f.lowongan || h.lowongan === f.lowongan) && (h.nama || '').toLowerCase().includes(search.toLowerCase())); if (f.sort === 'nilai_desc') d.sort((a, b) => b.nilai - a.nilai); if (f.sort === 'nilai_asc') d.sort((a, b) => a.nilai - b.nilai); if (f.sort === 'nama_asc') d.sort((a, b) => (a.nama || '').localeCompare(b.nama || '')); return d }, [gab, f, search])
  const avg = hasil.length ? Math.round(hasil.reduce((a, b) => a + b.nilai, 0) / hasil.length) : 0
  const tp = Math.ceil(fil.length / 10); const paged = fil.slice((page - 1) * 10, page * 10)
  return <div><h2 style={{ margin: 0 }}>🏆 Hasil — Ranking Per Lowongan + Desa</h2><p style={{ fontSize: 12, color: '#64748b' }}>Bukan global. Tiap Desa+Lowongan punya juara 1. Nilai sama = SERI. Tanpa passing grade.</p>
    <div style={{ ...card, marginTop: 12, background: 'linear-gradient(180deg,#fffbeb,#fff)' }}><b>🏆 Pemenang Per Grup ({pemenang.length} Grup)</b>{pemenang.length === 0 && <p>Belum ada hasil.</p>}{pemenang.map((g) => <div key={g.k} style={{ background: '#fff', border: g.seri ? '2px solid #f59e0b' : '1px solid #eef2ff', padding: 14, borderRadius: 14, marginTop: 10, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><b>{g.low}</b><div style={{ fontSize: 12, color: '#64748b' }}>📍 Desa {g.desa}, {g.kec} • {g.total} peserta</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{g.w.map((p) => <span key={p.id} style={{ background: '#fef3c7', border: '1px solid #f59e0b', padding: '6px 10px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>🏆 #{p._rank} {p.nama} — {p.nilai} ({p.benar}/{p.total_soal})</span>)}</div></div>{g.seri ? <span style={{ background: '#f59e0b', color: '#fff', padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, height: 'fit-content' }}>🤝 SERI — {g.w.length} PEMENANG</span> : <span style={{ background: '#dcfce7', color: '#16a34a', padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, height: 'fit-content' }}>✅ 1 PEMENANG</span>}</div>)}
    <button onClick={() => csv('pemenang-per-desa-lowongan.csv', pemenang.flatMap((g) => g.w.map((p) => ({ lowongan: g.low, desa: g.desa, kecamatan: g.kec, peringkat: p._rank, total: g.total, seri: g.seri ? 'YA' : 'TIDAK', nama: p.nama, nik: p.username, nilai: p.nilai, benar: p.benar, total_soal: p.total_soal, status: 'PEMENANG' })))} style={{ marginTop: 12, background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 12, fontWeight: 700 }}>⬇ Export Pemenang CSV</button></div>
    <div className="g3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginTop: 12 }}>{[['TOTAL UJIAN', hasil.length], ['TOTAL GRUP', daftar.length], ['RATA-RATA', avg]].map(([l, v]) => <div key={l} style={{ background: '#0f172a', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>{l}</span><div style={{ fontSize: 26, fontWeight: 900 }}>{v}</div></div>)}</div>
    <div style={{ ...card, marginTop: 12 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} /><Filter f={f} setF={(x) => { setF(x); setPage(1) }} data={gab} onReset={() => { setF({ provinsi: '', kabupaten: '', kecamatan: '', desa: '', lowongan: '', sort: 'nilai_desc' }); setSearch(''); setPage(1) }} /><p style={{ fontSize: 12, color: '#64748b' }}>💡 Pilih Desa+Lowongan untuk ranking grup itu. Peringkat di bawah = peringkat di grupnya.</p>
    <button onClick={() => csv('hasil-per-grup.csv', fil.map((h) => ({ peringkat: h._rank, total: h._total, nama: h.nama, nik: h.username, nilai: h.nilai, benar: h.benar, total_soal: h.total_soal, lowongan: h.lowongan || '', desa: h.desa || '', status: h._rank === 1 ? 'PEMENANG' : '' })))} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 12, fontWeight: 700 }}>⬇ Export Ranking CSV</button>
    {paged.map((h) => { const win = h._rank === 1; const seri = gab.filter((x) => x._key === h._key && x._rank === 1).length > 1 && win; return <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', background: win ? '#fef3c7' : '#f8fafc', border: win ? '2px solid #f59e0b' : '1px solid #eef2ff', padding: 14, borderRadius: 14, marginTop: 10, flexWrap: 'wrap', gap: 8 }}><div><b>#{h._rank} {win ? '🏆' : ''} {h.nama} {seri ? '🤝 SERI' : ''}</b><div style={{ fontSize: 12, color: '#64748b' }}>NIK: {h.username} • {h.benar}/{h.total_soal} • {h.lowongan} • Desa {h.desa} • #{h._rank} dari {h._total}</div>{win && <span style={{ fontSize: 11, background: '#16a34a', color: '#fff', padding: '3px 8px', borderRadius: 20, fontWeight: 800 }}>PEMENANG {h.lowongan} - {h.desa} {seri ? '(SERI)' : ''}</span>}</div><div style={{ textAlign: 'right' }}><div style={{ fontSize: 26, fontWeight: 900 }}>{h.nilai}</div><button onClick={async () => { if (!confirm('Reset ujian ' + h.nama + '?')) return; await supabase.from('hasil_ujian').delete().eq('id', h.id); await supabase.from('tokens').update({ dipakai: false, device_id: null }).eq('username', h.username); window.location.reload() }} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '6px 10px', borderRadius: 8, fontWeight: 700 }}>🔄 Reset</button></div></div> })}<Pag page={page} total={tp} on={setPage} /></div></div>
}

function KelolaToken() {
  const [list, setList] = useState([]); const [pend, setPend] = useState([]); const [gel, setGel] = useState(null); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [gf, setGf] = useState({ nama: 'Gelombang 1', jadwal_mulai: '', jadwal_selesai: '', durasi_menit: 120 })
  const load = async () => { const { data } = await supabase.from('tokens').select('*').order('id', { ascending: false }); setList(data || []); const { data: p } = await supabase.from('pendaftaran_peserta').select('*').order('nama'); setPend(p || []); const g = await getGel(); setGel(g); if (g) setGf({ nama: g.nama, jadwal_mulai: g.jadwal_mulai ? new Date(new Date(g.jadwal_mulai).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '', jadwal_selesai: g.jadwal_selesai ? new Date(new Date(g.jadwal_selesai).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '', durasi_menit: g.durasi_menit || 120 }) }
  useEffect(() => { load() }, [])
  const simpanGel = async (e) => { e.preventDefault(); if (!gel) { const { error } = await supabase.from('gelombang').insert([{ nama: gf.nama, jadwal_mulai: gf.jadwal_mulai ? new Date(gf.jadwal_mulai).toISOString() : null, jadwal_selesai: gf.jadwal_selesai ? new Date(gf.jadwal_selesai).toISOString() : null, durasi_menit: gf.durasi_menit, status: 'belum' }]); if (error) return alert(error.message) } else { const { error } = await supabase.from('gelombang').update({ nama: gf.nama, jadwal_mulai: gf.jadwal_mulai ? new Date(gf.jadwal_mulai).toISOString() : null, jadwal_selesai: gf.jadwal_selesai ? new Date(gf.jadwal_selesai).toISOString() : null, durasi_menit: gf.durasi_menit }).eq('id', gel.id); if (error) return alert(error.message) } alert('Jadwal disimpan!'); load() }
  const mulai = async () => { if (!gel) return alert('Simpan jadwal dulu!'); if (!confirm('MULAI ujian?')) return; await supabase.from('gelombang').update({ status: 'berjalan' }).eq('id', gel.id); alert('✅ UJIAN DIMULAI!'); load() }
  const tutup = async () => { if (!gel) return; if (!confirm('TUTUP ujian?')) return; await supabase.from('gelombang').update({ status: 'selesai' }).eq('id', gel.id); alert('⏹ Ditutup.'); load() }
  const resetGel = async () => { if (!gel) return; await supabase.from('gelombang').update({ status: 'belum' }).eq('id', gel.id); load() }
  const buatSemua = async () => { if (!confirm(`Buat token untuk ${pend.length} pendaftar?`)) return; let baru = 0; for (const p of pend) { const { data: cek } = await supabase.from('tokens').select('id').eq('username', p.nik).maybeSingle(); if (cek) continue; const kode = buatKodeToken(p.nama); const { error } = await supabase.from('tokens').insert([{ kode, nama_gelombang: gf.nama || 'Gelombang 1', aktif: true, username: p.nik, nama_peserta: p.nama, device_id: null, dipakai: false }]); if (!error) baru++ } alert(`Selesai! ${baru} token baru.`); load() }
  const resetDev = async (t) => { if (!confirm(`Reset device ${t.nama_peserta}? Token tetap: ${t.kode}`)) return; await supabase.from('tokens').update({ device_id: null }).eq('id', t.id); alert('Device di-reset!'); load() }
  const hapus = async (id) => { if (!confirm('Hapus token?')) return; await supabase.from('tokens').delete().eq('id', id); load() }
  const fil = list.filter((t) => (t.nama_peserta || '').toLowerCase().includes(search.toLowerCase()) || (t.username || '').includes(search) || (t.kode || '').toLowerCase().includes(search.toLowerCase())); const tp = Math.ceil(fil.length / 15); const paged = fil.slice((page - 1) * 15, page * 15)
  return <div><h2 style={{ margin: 0 }}>🔑 Token Per Peserta + Gelombang</h2><p style={{ fontSize: 12, color: '#64748b' }}>1 peserta = 1 token = 1 device. 1 gelombang bisa 1000 peserta.</p>
    <div className="g4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginTop: 12 }}>{[['TOTAL TOKEN', list.length], ['LAGI UJIAN', list.filter((t) => t.device_id && !t.dipakai).length], ['SUDAH DIPAKAI', list.filter((t) => t.dipakai).length], ['STATUS', (gel?.status || '—').toUpperCase()]].map(([l, v]) => <div key={l} style={{ background: '#0f172a', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>{l}</span><div style={{ fontSize: 22, fontWeight: 900 }}>{v}</div><div style={{ fontSize: 11 }}>{isBuka(gel) ? '🟢 BISA MASUK' : '🔴 BELUM BISA'}</div></div>)}</div>
    <form onSubmit={simpanGel} style={{ ...card, marginTop: 12 }}><b>🎯 Atur Gelombang (Jadwal + Tombol Manual)</b><p style={{ fontSize: 12, color: '#64748b' }}>Kalau lupa pencet MULAI, jadwal buka otomatis. Kalau pencet MULAI duluan, langsung kebuka.</p><div className="gf" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 120px', gap: '4px 12px' }}><div><div style={label}>NAMA</div><input value={gf.nama} onChange={(e) => setGf({ ...gf, nama: e.target.value })} style={input} /></div><div><div style={label}>MULAI</div><input type="datetime-local" value={gf.jadwal_mulai} onChange={(e) => setGf({ ...gf, jadwal_mulai: e.target.value })} style={input} /></div><div><div style={label}>SELESAI (TIMER TETAP JALAN)</div><input type="datetime-local" value={gf.jadwal_selesai} onChange={(e) => setGf({ ...gf, jadwal_selesai: e.target.value })} style={input} /></div><div><div style={label}>DURASI</div><input type="number" value={gf.durasi_menit} onChange={(e) => setGf({ ...gf, durasi_menit: Number(e.target.value) })} style={input} /></div></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}><button style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>💾 Simpan Jadwal</button><button type="button" onClick={mulai} style={{ background: '#16a34a', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>▶ MULAI SEKARANG</button><button type="button" onClick={tutup} style={{ background: '#dc2626', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>⏹ TUTUP PAKSA</button><button type="button" onClick={resetGel} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 12, fontWeight: 800 }}>🔄 Reset Belum Mulai</button></div></form>
    <div style={{ ...card, marginTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><b>Buat Token Semua Pendaftar</b><div style={{ fontSize: 12, color: '#64748b' }}>Klik sekali, {pend.length} token jadi.</div></div><button onClick={buatSemua} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '13px 20px', borderRadius: 14, fontWeight: 800 }}>🔑 Buat {pend.length} Token</button></div>
    <div style={{ ...card, marginTop: 12 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari nama / NIK / token..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} />{paged.map((t) => <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: 14, borderRadius: 14, marginTop: 10, flexWrap: 'wrap', gap: 10 }}><div><b>{t.nama_peserta}</b> <span style={{ fontSize: 11, background: '#fef3c7', padding: '3px 8px', borderRadius: 20, fontWeight: 800 }}>{t.kode}</span><div style={{ fontSize: 12, color: '#64748b' }}>NIK: {t.username} • {t.device_id ? '🔒 Terkunci' : '⚪ Belum terkunci'} • {t.dipakai ? '✅ Dipakai' : '⏳ Belum'}</div></div><div style={{ display: 'flex', gap: 6 }}>{t.device_id && <button onClick={() => resetDev(t)} style={{ background: '#eef2ff', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🔓 Reset Device</button>}<button onClick={() => hapus(t.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>Hapus</button></div></div>)}<Pag page={page} total={tp} on={setPage} /></div></div>
}

function KelolaSoal({ bisaEdit }) {
  const [list, setList] = useState([]); const [show, setShow] = useState(false); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [form, setForm] = useState({ kategori: 'agama', pertanyaan: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', kunci_jawaban: 'A' })
  const load = () => supabase.from('soal').select('*').order('id').then(({ data }) => setList((data || []).map(norm)))
  useEffect(() => { load() }, [])
  const simpan = async (e) => { e.preventDefault(); if (!form.pertanyaan || !form.opsi_a || !form.opsi_b) return alert('Pertanyaan + A + B wajib!'); const { error } = await supabase.from('soal').insert([form]); if (error) return alert(error.message); alert('Ditambah!'); setForm({ kategori: 'agama', pertanyaan: '', opsi_a: '', opsi_b: '', opsi_c: '', opsi_d: '', kunci_jawaban: 'A' }); setShow(false); load() }
  const hapus = async (id) => { if (!confirm('Hapus soal?')) return; await supabase.from('soal').delete().eq('id', id); load() }
  const fil = list.filter((s) => (s.pertanyaan || '').toLowerCase().includes(search.toLowerCase())); const tp = Math.ceil(fil.length / 10); const paged = fil.slice((page - 1) * 10, page * 10)
  return <div><div style={{ display: 'flex', justifyContent: 'space-between' }}><h2 style={{ margin: 0 }}>📚 Kelola Soal ({list.length})</h2>{bisaEdit && <button onClick={() => setShow(!show)} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 18px', borderRadius: 14, fontWeight: 800 }}>{show ? '✕ Tutup' : '+ Soal Baru'}</button>}</div>
    {bisaEdit && show && <form onSubmit={simpan} style={{ ...card, marginTop: 12 }}><div><div style={label}>KATEGORI</div><select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} style={input}><option>agama</option><option>TWK</option><option>TIU</option><option>TKP</option><option>Desa</option><option>Umum</option></select></div><div style={{ marginTop: 8 }}><div style={label}>PERTANYAAN</div><textarea value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} style={{ ...input, minHeight: 80 }} /></div>{['a', 'b', 'c', 'd'].map((k) => <div key={k} style={{ marginTop: 8 }}><div style={label}>OPSI {k.toUpperCase()}</div><input value={form['opsi_' + k]} onChange={(e) => setForm({ ...form, ['opsi_' + k]: e.target.value })} style={input} /></div>)}<div style={{ marginTop: 8 }}><div style={label}>KUNCI</div><select value={form.kunci_jawaban} onChange={(e) => setForm({ ...form, kunci_jawaban: e.target.value })} style={input}><option>A</option><option>B</option><option>C</option><option>D</option></select></div><button style={{ width: '100%', marginTop: 10, background: '#16a34a', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800 }}>💾 Simpan</button></form>}
    <div style={{ ...card, marginTop: 12 }}><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="🔍 Cari soal..." style={{ padding: '10px 14px', borderRadius: 20, border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }} />{paged.map((s, i) => <div key={s.id} style={{ background: '#f8fafc', padding: 14, borderRadius: 14, marginTop: 10 }}><b>Soal {(page - 1) * 10 + i + 1} • {s.kategori}</b> <span style={{ background: '#dcfce7', padding: '4px 10px', borderRadius: 20, fontSize: 12 }}>Kunci: {s.kunci_jawaban}</span><p>{s.pertanyaan}</p><div style={{ fontSize: 12, color: '#64748b' }}>A. {s.opsi_a} • B. {s.opsi_b} • C. {s.opsi_c} • D. {s.opsi_d}</div>{bisaEdit && <button onClick={() => hapus(s.id)} style={{ marginTop: 8, background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700 }}>🗑 Hapus</button>}</div>)}<Pag page={page} total={tp} on={setPage} /></div></div>
}

function DashboardPeserta() {
  const user = getUser(); const nav = useNavigate()
  const [hasil, setHasil] = useState([]); const [tok, setTok] = useState(null); const [gel, setGel] = useState(null); const [loadTok, setLoadTok] = useState(true); const [rg, setRg] = useState({ rank: 0, total: 0, lowongan: '-', desa: '-', grup: [], seri: false })
  useEffect(() => {
    supabase.from('hasil_ujian').select('*').eq('username', user?.username).order('created_at', { ascending: false }).then(({ data }) => setHasil(data || []))
    supabase.from('tokens').select('*').eq('username', user?.username).maybeSingle().then(({ data }) => { setTok(data); setLoadTok(false) })
    getGel().then(setGel)
    const loadAll = async () => { const { data: ha } = await supabase.from('hasil_ujian').select('*').order('nilai', { ascending: false }); const { data: pa } = await supabase.from('pendaftaran_peserta').select('nik, lowongan, desa'); const m = {}; (pa || []).forEach((p) => { m[p.nik] = p }); const ga = (ha || []).map((h) => ({ ...h, lowongan: m[h.username]?.lowongan || '-', desa: m[h.username]?.desa || '-' })); const saya = m[user?.username]; if (saya) { const grup = ga.filter((x) => x.lowongan === saya.lowongan && x.desa === saya.desa).sort((a, b) => b.nilai - a.nilai); let r = 0, prev = null; grup.forEach((x, i) => { if (x.nilai !== prev) { r = i + 1; prev = x.nilai } x._rank = r }); const me = grup.find((x) => x.username === user.username); setRg({ rank: me?._rank || 0, total: grup.length, lowongan: saya.lowongan, desa: saya.desa, grup, seri: grup.filter((x) => x._rank === 1).length > 1 }) } }
    loadAll()
  }, [])
  if (!user) return <Navigate to="/login" replace />
  const nilaiAkhir = hasil[0]?.nilai || 0; const sudah = hasil.length > 0; const adaTok = !!localStorage.getItem('cat_token'); const buka = isBuka(gel)
  const masuk = () => { if (sudah) return alert('Kamu sudah ujian! Nilai: ' + nilaiAkhir); if (!tok) return alert('Token belum dibuat panitia!'); if (!buka) { if (gel?.status === 'selesai') return alert('Ujian sudah ditutup.'); return alert(`Belum dibuka! Jadwal: ${gel?.jadwal_mulai ? new Date(gel.jadwal_mulai).toLocaleString('id-ID') : 'Menunggu panitia MULAI'}`) } localStorage.setItem('cat_nik', user.username); localStorage.setItem('cat_token', tok.kode); nav('/ujian') }
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/dashboard', icon: '📝', label: 'Mulai Ujian' }, { path: '/dashboard', icon: '📊', label: 'Hasil Saya' }]
  return <Layout menus={menus} user={user} active="/dashboard" title="STUDENT DASHBOARD" sub="CAT Desa • Peserta">
    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><h2 style={{ margin: 0 }}>OVERVIEW</h2><span style={{ background: '#fff', padding: '8px 12px', borderRadius: 12, fontSize: 12 }}>Hi, {user.nama} 👋 • Device: {getDeviceId().slice(0, 12)}...</span></div>
    <div style={{ background: tok ? 'linear-gradient(135deg,#0f172a,#312e81)' : '#fef3c7', color: tok ? '#fff' : '#0f172a', padding: 18, borderRadius: 20, marginTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}><div><div style={{ fontSize: 11, opacity: 0.8 }}>🔑 TOKEN KAMU (PRIBADI, JANGAN DIBAGIKAN)</div>{loadTok ? <div>Memuat...</div> : tok ? <><div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 2 }}>{tok.kode}</div><div style={{ fontSize: 12, opacity: 0.8 }}>{tok.dipakai ? '✅ Sudah dipakai' : tok.device_id ? '🔒 Terkunci ke device ini' : '⚪ Belum terkunci — terkunci saat pertama masuk'} • Hanya untuk NIK {user.username} + 1 device</div></> : <><div style={{ fontWeight: 900 }}>⏳ Token Belum Dibuat</div><div style={{ fontSize: 12 }}>Hubungi panitia.</div></>}</div><div style={{ textAlign: 'right' }}><div style={{ fontSize: 11, opacity: 0.8 }}>GELOMBANG</div><div style={{ fontWeight: 900 }}>{gel?.nama} • {gel?.status?.toUpperCase()}</div><div style={{ fontSize: 11 }}>{buka ? '🟢 TERBUKA — BISA MASUK' : '🔴 BELUM DIBUKA'}</div><div style={{ fontSize: 11 }}>{gel?.jadwal_mulai ? new Date(gel.jadwal_mulai).toLocaleString('id-ID') : ''} → {gel?.jadwal_selesai ? new Date(gel.jadwal_selesai).toLocaleString('id-ID') : ''}</div></div></div>
    {adaTok && !sudah && <div style={{ background: '#dbeafe', border: '2px solid #2563eb', padding: 14, borderRadius: 14, marginTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}><div><b>⏸️ Ujianmu Belum Selesai!</b><div style={{ fontSize: 12 }}>Jawaban tersimpan, timer tetap jalan.</div></div><button onClick={masuk} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '12px 20px', borderRadius: 12, fontWeight: 800 }}>▶ Lanjut Ujian</button></div>}
    <div className="g4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginTop: 12 }}>{[['TOTAL TESTS', hasil.length], ['NILAI TERBAIK', hasil.length ? hasil.reduce((m, h) => Math.max(m, h.nilai), 0) : 0], ['🏆 PERINGKAT DI GRUP', rg.rank > 0 ? '#' + rg.rank : '—'], ['NILAI TERAKHIR', nilaiAkhir]].map(([l, v]) => <div key={l} style={{ background: '#0f172a', color: '#fff', padding: 16, borderRadius: 18 }}><span style={{ fontSize: 11 }}>{l}</span><div style={{ fontSize: 26, fontWeight: 900 }}>{v}</div>{l.includes('PERINGKAT') && <div style={{ fontSize: 11 }}>dari {rg.total} • {rg.lowongan} - {rg.desa} {rg.rank === 1 && rg.total > 0 ? (rg.seri ? '🤝 SERI JUARA 1' : '🏆 PEMENANG') : ''}</div>}</div>)}</div>
    <div className="g2" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 12, marginTop: 12 }}>
      <div style={card}><b>MY RESULTS</b>{hasil.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada ujian.</p> : hasil.map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}><span>{new Date(h.created_at).toLocaleDateString('id-ID')} • {h.benar}/{h.total_soal} benar</span><b>{h.nilai}</b></div>)}
        {sudah ? <div style={{ marginTop: 14, background: '#fef3c7', border: '2px solid #f59e0b', padding: 16, borderRadius: 14, textAlign: 'center' }}><b>Kamu Sudah Ujian!</b><p style={{ fontSize: 13 }}>Nilai: <b>{nilaiAkhir}</b> • Peringkat #{rg.rank} dari {rg.total} di {rg.lowongan} - Desa {rg.desa} {rg.seri && rg.rank === 1 ? '(SERI)' : ''}</p><p style={{ fontSize: 12, color: '#92400e' }}>Ujian 1x. Mau ulang? Hubungi Panitia/Admin.</p></div> : <button onClick={masuk} style={{ width: '100%', marginTop: 14, background: buka ? '#2563eb' : '#94a3b8', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800 }}>{buka ? '▶ Masuk Ujian Dengan Token Saya' : '⏳ Menunggu Panitia Membuka'}</button>}
      </div>
      <div style={card}><b>🏆 RANKING DI GRUP KAMU</b><div style={{ fontSize: 11, color: '#64748b' }}>{rg.lowongan} - Desa {rg.desa} • {rg.total} peserta • Tanpa passing grade</div>{(rg.grup || []).slice(0, 10).map((h) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px', fontSize: 12, fontWeight: h.username === user.username ? 800 : 400, background: h.username === user.username ? '#fef3c7' : 'transparent', borderRadius: 8 }}><span>#{h._rank} {h._rank === 1 ? '🏆' : ''} {h.nama} {h.username === user.username ? '(Kamu)' : ''} {h._rank === 1 && rg.seri ? '🤝 SERI' : ''}</span><b>{h.nilai}</b></div>)}{rg.total === 0 && <p style={{ fontSize: 12, color: '#64748b' }}>Belum ada hasil di grup kamu.</p>}</div>
    </div></Layout>
}
function Ujian() {
  const nav = useNavigate()
  const user = getUser()
  const [soal, setSoal] = useState([])
  const [loading, setLoading] = useState(true)
  const [cur, setCur] = useState(0)
  const [jaw, setJaw] = useState({})
  const [sisa, setSisa] = useState(120 * 60)
  const [done, setDone] = useState(false)
  const [nilai, setNilai] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const [gel, setGel] = useState(null)

  useEffect(() => {
    const init = async () => {
      if (!user) { nav('/login'); return }
      try { setCur(Number(localStorage.getItem('cat_current_' + user.username) || 0)) } catch { setCur(0) }
      try { setJaw(JSON.parse(localStorage.getItem('cat_jawaban_' + user.username) || '{}')) } catch { setJaw({}) }
      const tk = localStorage.getItem('cat_token')
      const nk = localStorage.getItem('cat_nik')
      if (!tk || !nk) { alert('Masuk lewat dashboard + token kamu.'); nav('/dashboard'); return }
      const dev = getDeviceId()
      const resTok = await supabase.from('tokens').select('*').eq('kode', tk).eq('username', user.username).maybeSingle()
      const tv = resTok.data
      if (resTok.error || !tv) { alert('Token ini bukan milik kamu!'); localStorage.removeItem('cat_token'); nav('/dashboard'); return }
      if (tv.dipakai) { alert('Token sudah dipakai!'); localStorage.removeItem('cat_token'); nav('/dashboard'); return }
      const g = await getGel()
      setGel(g)
      if (!isBuka(g)) { alert('Ujian belum dibuka panitia!'); nav('/dashboard'); return }
      if (tv.device_id && tv.device_id !== dev) { alert('Token terkunci ke device lain! Hubungi Panitia/Admin untuk Reset Device.'); nav('/dashboard'); return }
      if (!tv.device_id) { await supabase.from('tokens').update({ device_id: dev }).eq('id', tv.id) }
      const resHasil = await supabase.from('hasil_ujian').select('*').eq('username', user.username)
      if (resHasil.data && resHasil.data.length > 0) { alert('Kamu sudah ujian! Nilai: ' + resHasil.data[0].nilai); localStorage.removeItem('cat_token'); nav('/dashboard'); return }
      if (g && g.jadwal_selesai) {
        const sisaDetik = Math.floor((new Date(g.jadwal_selesai).getTime() - Date.now()) / 1000)
        setSisa(Math.max(0, sisaDetik))
      } else if (g && g.durasi_menit) {
        const k = 'cat_mulai_' + user.username
        let m = localStorage.getItem(k)
        if (!m) { m = String(Date.now()); localStorage.setItem(k, m) }
        const jalan = Math.floor((Date.now() - Number(m)) / 1000)
        setSisa(Math.max(0, g.durasi_menit * 60 - jalan))
      }
      const resSoal = await supabase.from('soal').select('*').order('id').limit(100)
      if (resSoal.error) { alert(resSoal.error.message); nav('/dashboard'); return }
      const sd = resSoal.data || []
      if (sd.length === 0) { alert('Soal belum ada!'); nav('/dashboard'); return }
      const v = sd.map(norm).filter((s) => s.pertanyaan && (s.opsi_a || s.opsi_b))
      if (v.length === 0) { alert('Soal kosong!'); nav('/dashboard'); return }
      setSoal(v)
      setLoading(false)
    }
    init()
  }, [])

  useEffect(() => {
    if (!loading && soal.length > 0 && user) {
      localStorage.setItem('cat_jawaban_' + user.username, JSON.stringify(jaw))
      localStorage.setItem('cat_current_' + user.username, String(cur))
      localStorage.setItem('cat_sisa_' + user.username, String(sisa))
    }
  }, [jaw, cur, sisa, loading])

  useEffect(() => {
    if (loading || done) return
    if (sisa <= 0) { finish(); return }
    const t = setTimeout(() => setSisa(sisa - 1), 1000)
    return () => clearTimeout(t)
  }, [sisa, loading, done])

  const finish = async () => {
    let b = 0
    soal.forEach((s) => { if (jaw[s.id] === s.kunci_jawaban) b++ })
    const n = soal.length ? Math.round((b / soal.length) * 100) : 0
    setNilai(n)
    setDone(true)
    localStorage.removeItem('cat_jawaban_' + user.username)
    localStorage.removeItem('cat_current_' + user.username)
    localStorage.removeItem('cat_sisa_' + user.username)
    localStorage.removeItem('cat_mulai_' + user.username)
    localStorage.removeItem('cat_token')
    localStorage.removeItem('cat_nik')
    await supabase.from('tokens').update({ dipakai: true }).eq('username', user.username)
    await supabase.from('hasil_ujian').insert([{ username: user.username, nama: user.nama, nilai: n, benar: b, total_soal: soal.length }])
  }

  const pilih = (k) => setJaw({ ...jaw, [soal[cur].id]: k })
  const hapusJaw = () => { const n = { ...jaw }; delete n[soal[cur].id]; setJaw(n) }

  if (!user) return null
  if (loading) return <div style={{ padding: 40 }}>Memeriksa token + device + gelombang...<br /><span style={{ fontSize: 13, color: '#64748b' }}>Jawaban dikembalikan otomatis. Timer tetap jalan.</span></div>
  if (done) return <div style={{ padding: 40, textAlign: 'center' }}><h1>🎉 Selesai! Nilai: {nilai}</h1><p>Token hangus (1x pakai).</p><button onClick={() => nav('/dashboard')} style={{ padding: '12px 20px', background: '#2563eb', color: '#fff', border: 0, borderRadius: 10, marginRight: 8 }}>Lihat Ranking →</button><button onClick={doLogout} style={{ padding: '12px 20px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 10 }}>Keluar</button></div>

  const s = soal[cur]
  const menit = Math.floor(sisa / 60)
  const detik = sisa % 60
  const opsi = [{ key: 'A', text: s.opsi_a }, { key: 'B', text: s.opsi_b }, { key: 'C', text: s.opsi_c }, { key: 'D', text: s.opsi_d }, { key: 'E', text: s.opsi_e }].filter((o) => o.text && String(o.text).trim() !== '')
  const dijawab = Object.keys(jaw).length
  const belum = soal.length - dijawab
  const menus = [{ path: '/dashboard', icon: '🏠', label: 'Overview' }, { path: '/dashboard', icon: '📝', label: 'Mulai Ujian' }]

  return (
    <Layout menus={menus} user={user} active="/ujian" title="STUDENT DASHBOARD" sub="CAT Desa • Peserta" hideNav={true}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, background: '#fff', padding: '14px 18px', borderRadius: 16 }}>
        <div><b>📝 Ujian CAT • {gel?.nama || ''}</b><div style={{ fontSize: 12, color: '#64748b' }}>{user.nama} • Token: {localStorage.getItem('cat_token')} • 🔒 Device Terkunci • 💾 Auto-save • ⏰ Timer tetap jalan</div></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ background: '#dcfce7', padding: '8px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>✅ {dijawab}</span>
          <span style={{ background: '#fee2e2', padding: '8px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>⏳ {belum}</span>
          <span style={{ background: sisa < 600 ? '#fee2e2' : '#fef3c7', padding: '8px 14px', borderRadius: 20, fontWeight: 900 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span>
        </div>
      </div>
      <div style={{ height: 8, background: '#e2e8f0', borderRadius: 20, marginTop: 12, overflow: 'hidden' }}><div style={{ width: `${(dijawab / soal.length) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#2563eb,#16a34a)' }} /></div>
      <p style={{ fontSize: 12, color: '#64748b' }}>Progress: {dijawab}/{soal.length} • Refresh aman • Timer sampai {gel?.jadwal_selesai ? new Date(gel.jadwal_selesai).toLocaleTimeString('id-ID') : 'habis'}</p>
      <div className="gu" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 14, marginTop: 12, alignItems: 'start' }}>
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ background: '#eef2ff', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>Soal {cur + 1} dari {soal.length} • {s.kategori}</span><span style={{ fontSize: 12, fontWeight: 700, color: jaw[s.id] ? '#16a34a' : '#dc2626' }}>{jaw[s.id] ? `✅ ${jaw[s.id]}` : '⚪ Belum'}</span></div>
          <h3 style={{ lineHeight: 1.7, fontSize: 17 }}>{s.pertanyaan}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {opsi.map((o) => {
              const on = jaw[s.id] === o.key
              return <label key={o.key} onClick={() => pilih(o.key)} style={{ display: 'flex', gap: 12, border: on ? '2px solid #2563eb' : '1px solid #e2e8f0', background: on ? '#eff6ff' : '#fff', padding: 14, borderRadius: 14, cursor: 'pointer' }}><span style={{ minWidth: 32, height: 32, borderRadius: '50%', background: on ? '#2563eb' : '#f1f5f9', color: on ? '#fff' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{o.key}</span><span style={{ fontSize: 14, lineHeight: 1.6, paddingTop: 4 }}>{o.text}</span>{on && <span style={{ marginLeft: 'auto' }}>✅</span>}</label>
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button disabled={cur === 0} onClick={() => setCur(cur - 1)} style={{ flex: 1, padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontWeight: 700 }}>← Sebelumnya</button>
            {jaw[s.id] && <button onClick={hapusJaw} style={{ padding: '12px 16px', borderRadius: 12, border: '1px solid #fecaca', background: '#fee2e2', color: '#dc2626', fontWeight: 700 }}>🗑 Hapus</button>}
            {cur < soal.length - 1 ? <button onClick={() => setCur(cur + 1)} style={{ flex: 1, background: '#2563eb', color: '#fff', border: 0, padding: 12, borderRadius: 12, fontWeight: 800 }}>Berikutnya →</button> : <button onClick={() => setConfirm(true)} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 0, padding: 12, borderRadius: 12, fontWeight: 800 }}>✅ Selesai & Kumpulkan</button>}
          </div>
        </div>
        <div style={{ position: 'sticky', top: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={card}>
            <b>🧭 Navigasi Soal</b><p style={{ fontSize: 11, color: '#64748b' }}>Hijau = dijawab.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6 }}>
              {soal.map((it, i) => {
                const ok = !!jaw[it.id]
                const now = i === cur
                return <button key={it.id} onClick={() => setCur(i)} style={{ aspectRatio: '1', borderRadius: 10, border: now ? '3px solid #2563eb' : '1px solid #e2e8f0', background: ok ? '#16a34a' : now ? '#dbeafe' : '#fff', color: ok ? '#fff' : '#334155', fontWeight: 700, cursor: 'pointer' }}>{i + 1}</button>
              })}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button onClick={() => { const n = soal.findIndex((it, idx) => idx > cur && !jaw[it.id]); if (n !== -1) setCur(n); else alert('Semua setelah ini sudah dijawab!') }} style={{ flex: 1, background: '#fef3c7', border: '1px solid #f59e0b', padding: 10, borderRadius: 10, fontWeight: 700 }}>⏭ Belum Dijawab</button>
              <button onClick={() => setConfirm(true)} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 0, padding: 10, borderRadius: 10, fontWeight: 800 }}>✅ Selesai</button>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg,#fef3c7,#dbeafe)', padding: 14, borderRadius: 16 }}><b style={{ fontSize: 13 }}>💡 Tips</b><ul style={{ fontSize: 12, color: '#475569', lineHeight: 1.7, paddingLeft: 16 }}><li>Jawaban bisa diganti sebelum kumpul</li><li>Refresh aman, timer tetap jalan</li></ul></div>
        </div>
      </div>
      {confirm && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}><div style={{ background: '#fff', padding: 24, borderRadius: 20, width: '100%', maxWidth: 420, textAlign: 'center' }}><div style={{ fontSize: 36 }}>⚠️</div><h3>Kumpulkan?</h3><p style={{ fontSize: 13, color: '#64748b' }}>Dijawab: <b>{dijawab}</b> • Belum: <b>{belum}</b></p><div style={{ display: 'flex', gap: 8, marginTop: 16 }}><button onClick={() => setConfirm(false)} style={{ flex: 1, background: '#f1f5f9', border: 0, padding: 12, borderRadius: 12, fontWeight: 700 }}>Lanjut</button><button onClick={finish} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 0, padding: 12, borderRadius: 12, fontWeight: 800 }}>Ya, Kumpulkan ✅</button></div></div></div>}
    </Layout>
  )
}

function Admin() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/admin-soal') setTab('soal'); else if (loc.pathname === '/admin-user') setTab('user'); else if (loc.pathname === '/admin-token') setTab('token'); else if (loc.pathname === '/admin-pantau') setTab('pantau'); else if (loc.pathname === '/admin-daftar') setTab('daftar'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/admin', icon: '🏠', label: 'Overview' }, { path: '/admin-daftar', icon: '📝', label: 'Pendaftaran' }, { path: '/admin-user', icon: '👥', label: 'Kelola User' }, { path: '/admin-pantau', icon: '🏆', label: 'Hasil Ujian' }, { path: '/admin-soal', icon: '📚', label: 'Kelola Soal' }, { path: '/admin-token', icon: '🔑', label: 'Kelola Token' }]
  return <Layout menus={menus} user={user} active={loc.pathname} title="ADMIN DASHBOARD" sub="CAT Desa • Admin">{tab === 'overview' && <DashboardAdmin />}{tab === 'daftar' && <Pendaftaran />}{tab === 'soal' && <KelolaSoal bisaEdit={true} />}{tab === 'user' && <KelolaUser />}{tab === 'token' && <KelolaToken />}{tab === 'pantau' && <HasilUjian />}</Layout>
}
function Panitia() {
  const user = getUser(); const [tab, setTab] = useState('overview'); const loc = useLocation()
  useEffect(() => { if (loc.pathname === '/panitia-token') setTab('token'); else if (loc.pathname === '/panitia-soal') setTab('soal'); else if (loc.pathname === '/panitia-daftar') setTab('daftar'); else setTab('overview') }, [loc.pathname])
  const menus = [{ path: '/panitia', icon: '🏠', label: 'Overview' }, { path: '/panitia-daftar', icon: '📝', label: 'Pendaftaran' }, { path: '/panitia', icon: '🏆', label: 'Hasil Ujian' }, { path: '/panitia-token', icon: '🔑', label: 'Kelola Token' }, { path: '/panitia-soal', icon: '📚', label: 'Lihat Soal' }]
  return <Layout menus={menus} user={user} active={loc.pathname} title="PANITIA DASHBOARD" sub="CAT Desa • Panitia">{tab === 'overview' && <DashboardAdmin />}{tab === 'daftar' && <Pendaftaran />}{tab === 'token' && <KelolaToken />}{tab === 'soal' && <KelolaSoal bisaEdit={false} />}</Layout>
}
export default function App() {
  return <BrowserRouter><Routes>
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
  </Routes></BrowserRouter>
}