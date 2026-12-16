import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Layout from '../components/Layout.jsx'

export default function Dashboard(){
  const user = JSON.parse(localStorage.getItem('cat_user') || '{}')
  const [nik,setNik]=useState(''); const [token,setToken]=useState(''); const [err,setErr]=useState('')
  const nav=useNavigate()

  const masukUjian = async ()=>{
    setErr('')
    // VALIDASI KERAS No.2: Username harus sama dengan NIK
    if(user.role==='peserta' && nik.trim() !== user.username.trim()){
      setErr(`NIK yang kamu masukkan (${nik}) tidak sama dengan Username login kamu (${user.username}). Kamu tidak bisa masuk ujian orang lain!`)
      return
    }
    if(!nik || !token){ setErr('Isi NIK & Token dulu'); return }
    // Cek peserta + token gelombang
    const { data: peserta } = await supabase.from('peserta').select('*').eq('nik',nik).eq('token_gelombang',token).single()
    if(!peserta){ setErr('NIK / Token salah atau gelombang belum dibuka!'); return }
    // Buat / ambil sesi ujian
    let { data: ujian } = await supabase.from('ujian').select('*').eq('peserta_id',peserta.id).single()
    if(!ujian){ const { data: baru } = await supabase.from('ujian').insert({peserta_id:peserta.id,status:'mengerjakan',sisa_waktu:7200}).select().single(); ujian=baru }
    localStorage.setItem('ujian_id', ujian.id); localStorage.setItem('peserta_nama', peserta.nama)
    nav('/exam')
  }

  if(user.role==='admin') return <Layout title="Dashboard Admin"><div className="grid-3"><div className="card"><h3>📚 Kelola Soal</h3><p>Tambah, edit, hapus 100 soal ujian.</p><button className="btn" onClick={()=>nav('/admin-soal')}>Buka Soal →</button></div><div className="card"><h3>👀 Pantau & Nilai</h3><p>Lihat siapa yang sedang ujian & nilai.</p><button className="btn btn-ghost" onClick={()=>nav('/pengawas')}>Buka Pantau →</button></div><div className="card"><h3>👥 Peserta</h3><p>Username peserta = NIK, password dibagikan panitia.</p><span className="badge badge-green">200 Peserta • 4 Gelombang</span></div></div></Layout>

  if(user.role==='pengawas') return <Layout title="Dashboard Pengawas"><div className="card"><h3>👀 Pantau Ujian Live</h3><p>Lihat pelanggaran, yang diskualifikasi jadi merah.</p><button className="btn" onClick={()=>nav('/pengawas')}>Buka Pantau →</button></div></Layout>

  // PESERTA
  return (
    <Layout title={`Halo, ${user.nama || user.username} 👋`}>
      <div className="grid-2">
        <div className="card" style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)',color:'#fff'}}>
          <h3 style={{marginTop:0}}>Masuk Ujian</h3><p style={{opacity:.9}}>Username kamu: <b>{user.username}</b><br/>NIK harus sama dengan Username!</p>
          <label className="label" style={{color:'#fff'}}>NIK (Harus sama dengan Username)</label><input className="input" value={nik} onChange={e=>setNik(e.target.value)} placeholder="Masukkan NIK" />
          <div style={{height:10}}/><label className="label" style={{color:'#fff'}}>TOKEN GELOMBANG</label><input className="input" value={token} onChange={e=>setToken(e.target.value)} placeholder="DESA-G1-2026" />
          {err && <p style={{background:'#fff',color:'#dc2626',padding:10,borderRadius:10}}>{err}</p>}
          <button className="btn" style={{background:'#fff',color:'#4f46e5',width:'100%',marginTop:14}} onClick={masukUjian}>Masuk Ujian →</button>
        </div>
        <div className="card"><h3>📋 Tata Tertib</h3><ul style={{lineHeight:1.8}}><li>100 Soal, 120 Menit</li><li>3x Pindah Tab = Diskualifikasi</li><li>HP dikumpulkan, kecuali pengawas</li><li>Passing Grade: 60</li></ul><span className="badge">Gelombang kamu: Cek di papan pengumuman</span></div>
      </div>
    </Layout>
  )
}