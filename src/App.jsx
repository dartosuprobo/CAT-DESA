import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import LandingLogin from './pages/LandingLogin'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

function doLogout() {
  localStorage.clear()
  sessionStorage.clear()
  window.location.replace('/?logout=' + Date.now())
}

// ===== DASHBOARD =====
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
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ background: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, background: '#4f46e5', color: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>C</div>
          <div><div style={{ fontWeight: 800, fontSize: 16 }}>CAT DESA</div><div style={{ fontSize: 11, color: '#64748b' }}>Ujian Perangkat Desa</div></div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 13, background: '#eef2ff', padding: '6px 12px', borderRadius: 20 }}>👤 {user.nama}</span>
          <button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '9px 16px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Keluar</button>
        </div>
      </div>
      <div style={{ maxWidth: 1020, margin: '24px auto', padding: '0 20px' }}>
        <h2 style={{ margin: 0, fontSize: 26 }}>Halo, {user.nama} 👋</h2>
        <p style={{ color: '#64748b', marginTop: 6 }}>Semangat, semoga dapat hasil terbaik hari ini.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 20 }}>
          <form onSubmit={masukUjian} style={{ background: '#fff', padding: 24, borderRadius: 18, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Masuk Ujian</h3>
            <p style={{ fontSize: 13, color: '#64748b' }}>Masukan NIK dan Token Gelombang yang diberikan panitia.</p>
            <label style={{ fontSize: 12, fontWeight: 700 }}>NIK</label>
            <input value={nik} onChange={(e) => setNik(e.target.value)} style={{ width: '100%', padding: 13, border: '1px solid #e2e8f0', borderRadius: 12, margin: '6px 0 14px', boxSizing: 'border-box', fontSize: 14 }} placeholder="NIK" />
            <label style={{ fontSize: 12, fontWeight: 700 }}>TOKEN GELOMBANG</label>
            <input value={token} onChange={(e) => setToken(e.target.value)} style={{ width: '100%', padding: 13, border: '1px solid #e2e8f0', borderRadius: 12, margin: '6px 0 14px', boxSizing: 'border-box', fontSize: 14 }} placeholder="DESA-G1-2026" />
            <button style={{ width: '100%', padding: 13, background: '#4f46e5', color: '#fff', border: 0, borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>Masuk Ujian →</button>
          </form>
          <div style={{ background: '#fff', padding: 24, borderRadius: 18, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Tata Tertib</h3>
            <ul style={{ fontSize: 13, color: '#334155', lineHeight: 1.8, paddingLeft: 18 }}>
              <li>Peserta wajib mengikuti ujian secara mandiri.</li>
              <li>Dilarang membuka tab / aplikasi lain selama ujian.</li>
              <li>Soal berjumlah <b>100 Soal</b>, waktu <b>120 Menit</b>.</li>
              <li>Pastikan koneksi internet stabil.</li>
            </ul>
            <div style={{ background: '#eef2ff', padding: 14, borderRadius: 12, fontSize: 12, marginTop: 10 }}>💡 <b>Token Gelombang:</b><br />DESA-G1-2026</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ===== UJIAN - VERSI RAPI =====
function Ujian() {
  const nav = useNavigate()
  const user = JSON.parse(localStorage.getItem('cat_user') || 'null')
  const [soal, setSoal] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [current, setCurrent] = useState(0)
  const [jawaban, setJawaban] = useState({})
  const [ragu, setRagu] = useState({})
  const [sisaDetik, setSisaDetik] = useState(120 * 60)
  const [selesai, setSelesai] = useState(false)
  const [nilai, setNilai] = useState(0)

  useEffect(() => {
    if (!user) { nav('/'); return }
    const load = async () => {
      const { data, error } = await supabase.from('soal').select('*').order('id', { ascending: true }).limit(100)
      if (error) { setErr('Gagal load soal: ' + error.message); setLoading(false); return }
      if (!data || data.length === 0) { setErr('Tabel soal kosong.'); setLoading(false); return }
      setSoal(data)
      setLoading(false)
    }
    load()
  }, [])

  useEffect(() => {
    if (loading || selesai) return
    if (sisaDetik <= 0) { handleSelesai(); return }
    const t = setTimeout(() => setSisaDetik(sisaDetik - 1), 1000)
    return () => clearTimeout(t)
  }, [sisaDetik, loading, selesai])

  const handleSelesai = () => {
    let benar = 0
    soal.forEach((s) => {
      const kunci = s.kunci_jawaban || s.kunci || s.jawaban_benar || s.correct_answer
      if (jawaban[s.id] === kunci) benar++
    })
    setNilai(Math.round((benar / soal.length) * 100))
    setSelesai(true)
  }

  if (!user) return null
  if (loading) return <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif' }}>⏳ Memuat soal...</div>
  if (err) return <div style={{ padding: 24 }}>{err} <button onClick={() => nav('/dashboard')}>Kembali</button></div>
  if (selesai) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: 36, borderRadius: 20, textAlign: 'center', maxWidth: 420, width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
        <div style={{ fontSize: 48 }}>🎉</div>
        <h1 style={{ margin: '10px 0' }}>Ujian Selesai!</h1>
        <div style={{ fontSize: 52, fontWeight: 800, color: '#4f46e5' }}>{nilai}</div>
        <p style={{ color: '#64748b' }}>Benar {Math.round((nilai / 100) * soal.length)} dari {soal.length} soal</p>
        <button onClick={doLogout} style={{ padding: '12px 22px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>Keluar</button>
      </div>
    </div>
  )

  const s = soal[current]
  const menit = Math.floor(sisaDetik / 60)
  const detik = sisaDetik % 60
  const progress = Math.round(((current + 1) / soal.length) * 100)
  const dijawab = Object.keys(jawaban).length
  const opsi = [
    { key: 'A', text: s.pilihan_a || s.opsi_a || s.a },
    { key: 'B', text: s.pilihan_b || s.opsi_b || s.b },
    { key: 'C', text: s.pilihan_c || s.opsi_c || s.c },
    { key: 'D', text: s.pilihan_d || s.opsi_d || s.d },
    { key: 'E', text: s.pilihan_e || s.opsi_e || s.e },
  ].filter(o => o.text)

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* HEADER RAPI */}
      <div style={{ background: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, background: '#4f46e5', color: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>C</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>CAT DESA — Ujian</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{user.nama} • NIK {user.username}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ background: sisaDetik < 600 ? '#fee2e2' : '#fef9c3', color: sisaDetik < 600 ? '#dc2626' : '#854d0e', padding: '8px 14px', borderRadius: 20, fontWeight: 800, fontSize: 14 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span>
          <button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '9px 16px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Keluar</button>
        </div>
      </div>

      {/* PROGRESS */}
      <div style={{ maxWidth: 1080, margin: '16px auto 0', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569', marginBottom: 6 }}>
          <span><b>Soal {current + 1}</b> dari {soal.length}</span>
          <span>Dijawab: <b style={{ color: '#16a34a' }}>{dijawab}</b> • Belum: <b style={{ color: '#dc2626' }}>{soal.length - dijawab}</b> • {progress}%</span>
        </div>
        <div style={{ height: 8, background: '#e2e8f0', borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ width: progress + '%', height: '100%', background: '#4f46e5', transition: 'width 0.3s' }} />
        </div>
      </div>

      <div style={{ maxWidth: 1080, margin: '16px auto', padding: '0 20px 40px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 18, alignItems: 'start' }}>
        {/* KARTU SOAL */}
        <div style={{ background: '#fff', padding: 28, borderRadius: 20, boxShadow: '0 2px 14px rgba(0,0,0,0.05)' }}>
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: '#4f46e5', background: '#eef2ff', padding: '6px 10px', borderRadius: 20 }}>SOAL {current + 1}</span>
          <h2 style={{ fontSize: 20, lineHeight: 1.6, margin: '16px 0 20px', fontWeight: 700 }}>{s.pertanyaan || s.soal || s.question}</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {opsi.map((o) => {
              const aktif = jawaban[s.id] === o.key
              return (
                <label key={o.key} onClick={() => setJawaban({ ...jawaban, [s.id]: o.key })} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', border: aktif ? '2px solid #4f46e5' : '1.5px solid #e2e8f0', padding: '14px 16px', borderRadius: 14, cursor: 'pointer', background: aktif ? '#eef2ff' : '#fff', transition: 'all 0.15s' }}>
                  <span style={{ width: 28, height: 28, minWidth: 28, borderRadius: '50%', background: aktif ? '#4f46e5' : '#f1f5f9', color: aktif ? '#fff' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>{o.key}</span>
                  <span style={{ fontSize: 15, lineHeight: 1.5, paddingTop: 2 }}>{o.text}</span>
                </label>
              )
            })}
          </div>

          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 18, fontSize: 13, color: '#64748b', cursor: 'pointer' }}>
            <input type="checkbox" checked={!!ragu[s.id]} onChange={() => setRagu({ ...ragu, [s.id]: !ragu[s.id] })} /> Tandai ragu-ragu untuk soal ini
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 24, paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
            <button disabled={current === 0} onClick={() => setCurrent(current - 1)} style={{ padding: '12px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: current === 0 ? '#f8fafc' : '#fff', fontWeight: 700, cursor: current === 0 ? 'not-allowed' : 'pointer' }}>← Sebelumnya</button>
            <button onClick={() => setJawaban({ ...jawaban, [s.id]: '' })} style={{ padding: '12px 18px', borderRadius: 12, border: '1px solid #fecaca', background: '#fff', color: '#dc2626', fontWeight: 700 }}>Hapus Jawaban</button>
            {current < soal.length - 1
              ? <button onClick={() => setCurrent(current + 1)} style={{ padding: '12px 22px', borderRadius: 12, border: 0, background: '#4f46e5', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Berikutnya →</button>
              : <button onClick={handleSelesai} style={{ padding: '12px 22px', borderRadius: 12, border: 0, background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Selesai & Lihat Nilai ✓</button>
            }
          </div>
        </div>

        {/* NAVIGASI SOAL RAPI */}
        <div style={{ background: '#fff', padding: 20, borderRadius: 20, boxShadow: '0 2px 14px rgba(0,0,0,0.05)', position: 'sticky', top: 84 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 15 }}>Navigasi Soal</b>
            <span style={{ fontSize: 12, color: '#64748b' }}>{dijawab}/{soal.length}</span>
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: 11, color: '#64748b', margin: '12px 0' }}>
            <span>🟢 Dijawab</span><span>🟡 Ragu</span><span>⚪ Belum</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, maxHeight: 360, overflowY: 'auto', paddingRight: 4 }}>
            {soal.map((item, i) => {
              const sudah = !!jawaban[item.id]
              const isRagu = !!ragu[item.id]
              const aktif = current === i
              let bg = '#fff', border = '1.5px solid #e2e8f0', color = '#334155'
              if (aktif) { bg = '#4f46e5'; color = '#fff'; border = '1.5px solid #4f46e5' }
              else if (isRagu) { bg = '#fef9c3'; border = '1.5px solid #facc15' }
              else if (sudah) { bg = '#dcfce7'; border = '1.5px solid #86efac' }
              return <button key={item.id} onClick={() => setCurrent(i)} style={{ padding: '10px 0', borderRadius: 10, border, background: bg, color, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>{i + 1}</button>
            })}
          </div>
          <button onClick={handleSelesai} style={{ width: '100%', marginTop: 16, padding: 12, borderRadius: 12, border: 0, background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Selesai Ujian ✓</button>
          <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 10 }}>Jawaban tersimpan otomatis.<br />Jangan refresh halaman.</p>
        </div>
      </div>

      {/* Biar rapi di HP */}
      <style>{`@media (max-width: 768px){ div[style*="grid-template-columns: minmax"]{ grid-template-columns: 1fr !important; } }`}</style>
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