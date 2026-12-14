import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'
export default function Login() {
  const [nik, setNik] = useState('')
  const [token, setToken] = useState('')
  const navigate = useNavigate()
  const handleLogin = async () => {
    const { data: peserta } = await supabase.from('peserta').select('*').eq('nik', nik).eq('token', token).single()
    if (!peserta) return alert('NIK / Token Salah!')
    let { data: ujian } = await supabase.from('ujian').select('*').eq('peserta_id', peserta.id).single()
    if (!ujian) {
      const { data: baru } = await supabase.from('ujian').insert({ peserta_id: peserta.id }).select().single()
      ujian = baru
    }
    if (ujian.status === 'selesai') return alert('Kamu sudah selesai ujian!')
    localStorage.setItem('peserta', JSON.stringify(peserta))
    localStorage.setItem('ujian_id', ujian.id)
    if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen()
    navigate('/exam')
  }
  return (
    <div style={{ maxWidth: 400, margin: '50px auto', textAlign: 'center' }}>
      <h2>CAT PERANGKAT DESA</h2><p>200 Peserta - 1 Sesi - 100 Soal - 120 Menit</p>
      <input placeholder="NIK (16 digit)" value={nik} onChange={e => setNik(e.target.value)} style={{ width: '100%', padding: 12, marginBottom: 10 }} />
      <input placeholder="Token Ujian" value={token} onChange={e => setToken(e.target.value)} style={{ width: '100%', padding: 12, marginBottom: 10 }} />
      <button onClick={handleLogin} style={{ width: '100%', padding: 12, background: '#2563eb', color: 'white', border: 'none' }}>MULAI UJIAN</button>
    </div>
  )
}
