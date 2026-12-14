import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Result() {
  const [nilai, setNilai] = useState(null)
  const ujianId = localStorage.getItem('ujian_id')
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('ujian').select('nilai').eq('id', ujianId).single()
      setNilai(data)
    }
    load()
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {})
  }, [])
  return (
    <div style={{ maxWidth: 500, margin: '80px auto', textAlign: 'center', padding: 20, border: '1px solid #ddd', borderRadius: 10 }}>
      <h2>Ujian Selesai!</h2>
      {nilai ? <><h1 style={{ fontSize: 60 }}>{nilai.nilai} / 100</h1><p>{nilai.nilai >= 60 ? 'LULUS Passing Grade (60)' : 'Di bawah Passing Grade (60)'}</p></> : <p>Menghitung nilai...</p>}
      <p>Lapor ke panitia di depan.</p>
    </div>
  )
}
