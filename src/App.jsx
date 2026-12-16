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
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b>CAT DESA</b>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 13 }}>👤 {user.nama}</span>
          <button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 14px', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>Keluar</button>
        </div>
      </div>
      <div style={{ maxWidth: 1000, margin: '20px auto', padding: '0 16px' }}>
        <h2 style={{ margin: 0 }}>Halo, {user.nama} 👋</h2>
        <p style={{ color: '#64748b' }}>Semangat, semoga dapat hasil terbaik hari ini.</p>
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
            <ul style={{ fontSize: 13, color: '#334155', lineHeight: 1.7 }}>
              <li>Peserta wajib mengikuti ujian secara mandiri.</li>
              <li>Dilarang membuka tab / aplikasi lain selama ujian.</li>
              <li>Soal berjumlah <b>100 Soal</b>, waktu <b>120 Menit</b>.</li>
              <li>Pastikan koneksi internet stabil.</li>
            </ul>
            <div style={{ background: '#eef2ff', padding: 12, borderRadius: 10, fontSize: 12 }}>💡 <b>Token Gelombang:</b><br />DESA-G1-2026</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ===== UJIAN BENERAN - NYAMBUNG KE SUPABASE =====
function Ujian() {
  const nav = useNavigate()
  const user = JSON.parse(localStorage.getItem('cat_user') || 'null')
  const [soal, setSoal] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [current, setCurrent] = useState(0)
  const [jawaban, setJawaban] = useState({})
  const [sisaDetik, setSisaDetik] = useState(120 * 60)
  const [selesai, setSelesai] = useState(false)
  const [nilai, setNilai] = useState(0)

  useEffect(() => {
    if (!user) { nav('/'); return }
    const load = async () => {
      const { data, error } = await supabase.from('soal').select('*').order('id', { ascending: true }).limit(100)
      console.log('LOAD SOAL:', { data, error })
      if (error) { setErr('Gagal load soal: ' + error.message); setLoading(false); return }
      if (!data || data.length === 0) { setErr('Tabel soal kosong / nama tabel bukan soal. Cek di Supabase Table Editor.'); setLoading(false); return }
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
  if (loading) return <div style={{ padding: 24, fontFamily: 'sans-serif' }}>Memuat soal... Tunggu sebentar...</div>
  if (err) return (
    <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h2>⚠️ {err}</h2>
      <p>Buka Supabase &gt; Table Editor, liat nama tabel soal kamu. Kalau bukan <b>soal</b>, ganti di App.jsx baris <code>from('soal')</code> jadi nama tabel kamu.</p>
      <button onClick={() => nav('/dashboard')} style={{ padding: '10px 16px', background: '#4f46e5', color: '#fff', border: 0, borderRadius: 8 }}>Kembali ke Dashboard</button>
    </div>
  )
  if (selesai) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1>🎉 Ujian Selesai!</h1>
      <h2>Nilai Kamu: {nilai}</h2>
      <p>Benar {Math.round((nilai / 100) * soal.length)} dari {soal.length} soal</p>
      <button onClick={doLogout} style={{ padding: '12px 20px', background: '#ef4444', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700 }}>Keluar</button>
    </div>
  )

  const s = soal[current]
  const menit = Math.floor(sisaDetik / 60)
  const detik = sisaDetik % 60
  const opsi = [
    { key: 'A', text: s.pilihan_a || s.opsi_a || s.a },
    { key: 'B', text: s.pilihan_b || s.opsi_b || s.b },
    { key: 'C', text: s.pilihan_c || s.opsi_c || s.c },
    { key: 'D', text: s.pilihan_d || s.opsi_d || s.d },
    { key: 'E', text: s.pilihan_e || s.opsi_e || s.e },
  ].filter(o => o.text)

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0 }}>
        <b>CAT DESA - Ujian | {user.nama}</b>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ background: '#fee2e2', color: '#dc2626', padding: '6px 12px', borderRadius: 8, fontWeight: 700 }}>⏰ {menit}:{detik < 10 ? '0' + detik : detik}</span>
          <button onClick={doLogout} style={{ background: '#fee2e2', color: '#dc2626', border: 0, padding: '8px 12px', borderRadius: 8, fontWeight: 700 }}>Keluar</button>
        </div>
      </div>
      <div style={{ maxWidth: 900, margin: '20px auto', padding: '0 16px', display: 'grid', gridTemplateColumns: '1fr 200px', gap: 16 }}>
        <div style={{ background: '#fff', padding: 20, borderRadius: 14 }}>
          <p style={{ fontSize: 13, color: '#64748b' }}>Soal {current + 1} dari {soal.length}</p>
          <h3 style={{ lineHeight: 1.6 }}>{s.pertanyaan || s.soal || s.question}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
            {opsi.map((o) => (
              <label key={o.key} style={{ border: jawaban[s.id] === o.key ? '2px solid #4f46e5' : '1px solid #ddd', padding: 12, borderRadius: 10, cursor: 'pointer', background: jawaban[s.id] === o.key ? '#eef2ff' : '#fff' }}>
                <input type="radio" name={'soal-' + s.id} checked={jawaban[s.id] === o.key} onChange={() => setJawaban({ ...jawaban, [s.id]: o.key })} /> <b>{o.key}.</b> {o.text}
              </label>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
            <button disabled={current === 0} onClick={() => setCurrent(current - 1)} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid #ddd', background: '#fff' }}>← Sebelumnya</button>
            {current < soal.length - 1
              ? <button onClick={() => setCurrent(current + 1)} style={{ padding: '10px 16px', borderRadius: 8, border: 0, background: '#4f46e5', color: '#fff', fontWeight: 700 }}>Berikutnya →</button>
              : <button onClick={handleSelesai} style={{ padding: '10px 16px', borderRadius: 8, border: 0, background: '#16a34a', color: '#fff', fontWeight: 700 }}>Selesai & Lihat Nilai ✓</button>
            }
          </div>
        </div>
        <div style={{ background: '#fff', padding: 16, borderRadius: 14, height: 'fit-content' }}>
          <b>Navigasi Soal</b>
          <p style={{ fontSize: 12, color: '#64748b' }}>Dijawab: {Object.keys(jawaban).length} / {soal.length}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
            {soal.map((item, i) => (
              <button key={item.id} onClick={() => setCurrent(i)} style={{ padding: 8, borderRadius: 6, border: current === i ? '2px solid #4f46e5' : '1px solid #ddd', background: jawaban[item.id] ? '#dcfce7' : '#fff', cursor: 'pointer', fontWeight: 700 }}>{i + 1}</button>
            ))}
          </div>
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
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ujian" element={<Ujian />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}