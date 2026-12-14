import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'
export default function Exam() {
  const [soalList, setSoalList] = useState([])
  const [current, setCurrent] = useState(0)
  const [jawaban, setJawaban] = useState({})
  const [ragu, setRagu] = useState({})
  const [sisaWaktu, setSisaWaktu] = useState(120 * 60)
  const navigate = useNavigate()
  const ujianId = localStorage.getItem('ujian_id')
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('soal_ujian').select('*')
      const acak = (arr) => [...arr].sort(() => Math.random() - 0.5)
      const agama = acak(data.filter(s => s.kategori === 'agama')).slice(0, 20)
      const bindo = acak(data.filter(s => s.kategori === 'bindo')).slice(0, 20)
      const umum = acak(data.filter(s => s.kategori === 'penget_umum')).slice(0, 20)
      const wawasan = acak(data.filter(s => s.kategori === 'wawasan')).slice(0, 20)
      const pemdes = acak(data.filter(s => s.kategori === 'pemdes')).slice(0, 20)
      setSoalList([...agama, ...bindo, ...umum, ...wawasan, ...pemdes])
    }
    load()
  }, [])
  useEffect(() => {
    const hitung = async () => {
      const { data: uj } = await supabase.from('ujian').select('waktu_mulai').eq('id', ujianId).single()
      if (!uj) return
      const sisa = (120 * 60) - Math.floor((Date.now() - new Date(uj.waktu_mulai).getTime()) / 1000)
      setSisaWaktu(sisa > 0 ? sisa : 0)
      if (sisa <= 0) handleSubmit()
    }
    hitung()
    const t = setInterval(hitung, 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const handleVis = async () => {
      if (document.hidden) {
        alert('PERINGATAN! Jangan pindah tab! 3x = Diskualifikasi.')
        const { data: uj } = await supabase.from('ujian').select('pelanggaran').eq('id', ujianId).single()
        const baru = (uj?.pelanggaran || 0) + 1
        await supabase.from('ujian').update({ pelanggaran: baru }).eq('id', ujianId)
        if (baru >= 3) handleSubmit()
      }
    }
    document.addEventListener('visibilitychange', handleVis)
    return () => document.removeEventListener('visibilitychange', handleVis)
  }, [])
  const pilihJawaban = async (soalId, huruf) => {
    setJawaban(prev => ({ ...prev, [soalId]: huruf }))
    await supabase.from('jawaban_peserta').upsert({ ujian_id: ujianId, soal_id: soalId, jawaban_dipilih: huruf }, { onConflict: 'ujian_id,soal_id' })
  }
  const handleSubmit = async () => {
    await supabase.rpc('hitung_nilai', { p_ujian_id: ujianId })
    navigate('/result')
  }
  if (!soalList.length) return <p>Loading soal...</p>
  const soal = soalList[current]
  const menit = Math.floor(sisaWaktu / 60)
  const detik = sisaWaktu % 60
  return (
    <div style={{ display: 'flex', gap: 20, padding: 20 }}>
      <div style={{ flex: 3 }}>
        <h3>Sisa Waktu: {menit}:{detik < 10 ? '0' + detik : detik}</h3>
        <p>Soal {current + 1} dari 100 - {soal.kategori}</p>
        <h3>{soal.pertanyaan}</h3>
        {['A','B','C','D'].map(h => {
          const teks = soal[`opsi_${h.toLowerCase()}`]
          return <button key={h} onClick={() => pilihJawaban(soal.id, h)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: 12, marginBottom: 8, background: jawaban[soal.id] === h ? '#dbeafe' : 'white', border: '1px solid #ccc' }}>{h}. {teks}</button>
        })}
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button disabled={current === 0} onClick={() => setCurrent(current - 1)}>Sebelumnya</button>
          <button onClick={() => setRagu(p => ({ ...p, [soal.id]: !p[soal.id] }))}>{ragu[soal.id] ? 'Batal Ragu' : 'Ragu-ragu'}</button>
          {current < 99 ? <button onClick={() => setCurrent(current + 1)}>Selanjutnya</button> : <button onClick={handleSubmit} style={{ background: 'red', color: 'white' }}>SELESAI & KIRIM</button>}
        </div>
      </div>
      <div style={{ flex: 1, border: '1px solid #ccc', padding: 10, height: 'fit-content' }}>
        <p><b>Panel Soal</b></p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
          {soalList.map((s, i) => <button key={s.id} onClick={() => setCurrent(i)} style={{ padding: 8, background: ragu[s.id] ? '#facc15' : jawaban[s.id] ? '#22c55e' : current === i ? '#93c5fd' : 'white' }}>{i + 1}</button>)}
        </div>
      </div>
    </div>
  )
}
