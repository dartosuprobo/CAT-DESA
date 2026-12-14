import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Exam() {
  const [soal, setSoal] = useState([])
  const [current, setCurrent] = useState(0)
  const [jawaban, setJawaban] = useState({})
  const [sisaDetik, setSisaDetik] = useState(120 * 60)
  const [showPeta, setShowPeta] = useState(false)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('soal_ujian').select('*').order('id')
      if (data) setSoal(data)
      setLoading(false)
    }
    load()
  }, [])

  useEffect(() => {
    if (sisaDetik <= 0) { handleSelesai(); return }
    const t = setInterval(() => setSisaDetik(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [sisaDetik])

  const pilihJawaban = (huruf) => {
    setJawaban(prev => ({ ...prev, [soal[current].id]: huruf }))
  }

  const handleSelesai = async () => {
    const ujianId = localStorage.getItem('ujian_id')
    const peserta = JSON.parse(localStorage.getItem('peserta') || '{}')
    let benar = 0
    soal.forEach(s => { if (jawaban[s.id] === s.jawaban_benar) benar++ })
    const nilai = Math.round((benar / soal.length) * 100)
    if (ujianId) {
      await supabase.from('ujian').update({ status: 'selesai', nilai, jawaban: jawaban }).eq('id', ujianId)
    }
    alert(`Ujian selesai! Nilai kamu: ${nilai}`)
    navigate('/')
  }

  const prev = () => { if (current > 0) setCurrent(current - 1); window.scrollTo(0,0) }
  const next = () => { if (current < soal.length - 1) setCurrent(current + 1); window.scrollTo(0,0) }

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Memuat soal...</div>
  if (soal.length === 0) return <div style={{ padding: 40, textAlign: 'center' }}>Soal belum ada di Supabase!</div>

  const s = soal[current]
  const dijawabCount = Object.keys(jawaban).length

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', paddingBottom: 100 }}>
      {/* HEADER + PROGRESS */}
      <div style={{ background: 'white', padding: '12px 16px', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
          <span>Soal {current + 1} dari {soal.length}</span>
          <span style={{ color: sisaDetik < 300 ? '#ef4444' : '#2563eb' }}>⏱️ {Math.floor(sisaDetik/60)}:{String(sisaDetik%60).padStart(2,'0')}</span>
        </div>
        <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ width: `${(dijawabCount / soal.length)*100}%`, height: '100%', background: '#22c55e', transition: '.3s' }} />
        </div>
        <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>✅ Sudah dijawab: {dijawabCount} / {soal.length}</div>
      </div>

      {/* PETA SOAL */}
      {showPeta && (
        <div style={{ padding: 16, background: 'white', margin: 16, borderRadius: 20 }}>
          <h4 style={{ marginBottom: 12 }}>🗺️ Peta Soal - Klik untuk loncat</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {soal.map((item, i) => (
              <button key={item.id} className={`nomor ${jawaban[item.id] ? 'dijawab' : ''} ${i === current ? 'aktif' : ''}`} onClick={() => { setCurrent(i); setShowPeta(false); window.scrollTo(0,0) }}>{i+1}</button>
            ))}
          </div>
          <button className="btn-ghost" style={{ marginTop: 14 }} onClick={() => setShowPeta(false)}>Tutup Peta</button>
        </div>
      )}

      {/* SOAL */}
      <div style={{ padding: 16 }}>
        <div className="card">
          <span className="badge" style={{ background: '#eff6ff', color: '#2563eb' }}>{s.kategori || 'Soal'}</span>
          <h3 style={{ fontSize: 17, lineHeight: 1.5, margin: '12px 0 16px' }}>{s.pertanyaan}</h3>
          {['A','B','C','D','E'].map(huruf => {
            const isi = s['opsi_' + huruf.toLowerCase()] || s['pilihan_' + huruf.toLowerCase()] || s[huruf]
            if (!isi) return null
            return (
              <button key={huruf} className={`opsi ${jawaban[s.id] === huruf ? 'active' : ''}`} onClick={() => pilihJawaban(huruf)}>
                <span className="huruf">{huruf}</span><span>{isi}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* NAVIGASI BAWAH HP */}
      <div className="exam-bottom">
        <button className="btn-ghost" style={{ flex: 1 }} onClick={prev} disabled={current === 0}>← Sebelumnya</button>
        <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setShowPeta(!showPeta)}>🗺️ Peta</button>
        {current === soal.length - 1
          ? <button className="btn-primary" style={{ flex: 1, background: '#22c55e' }} onClick={handleSelesai}>✅ Selesai</button>
          : <button className="btn-primary" style={{ flex: 1 }} onClick={next}>Lanjut →</button>
        }
      </div>
    </div>
  )
}