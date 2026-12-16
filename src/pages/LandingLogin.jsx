import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function LandingLogin(){
  const [username,setUsername]=useState(''); const [password,setPassword]=useState('')
  const [err,setErr]=useState(''); const nav=useNavigate()

  const login = async (e)=>{
    e.preventDefault(); setErr('')
    // 1. Cek user di tabel users (username = NIK untuk peserta)
    const { data } = await supabase.from('users').select('*').eq('username',username).eq('password',password).single()
    if(!data){ setErr('Username / Password salah!'); return }
    localStorage.setItem('cat_user', JSON.stringify(data))
    nav('/dashboard')
  }

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#4f46e5,#7c3aed,#0ea5e9)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{display:'grid',gridTemplateColumns:'1.2fr 1fr',maxWidth:980,width:'100%',background:'#fff',borderRadius:24,overflow:'hidden',boxShadow:'0 20px 50px rgba(0,0,0,.25)'}} className="login-grid">
        <div style={{padding:36,background:'#0f172a',color:'#fff'}}>
          <h1 style={{fontSize:38,lineHeight:1.1,margin:0}}>CAT Desa<br/><span style={{color:'#a5b4fc'}}>Senori 2026</span></h1>
          <p style={{color:'#cbd5e1',lineHeight:1.6}}>Tes Perangkat Desa yang jujur, cepat & transparan.<br/>100 Soal • 120 Menit • Nilai Langsung Keluar.</p>
          <div style={{display:'flex',gap:10,marginTop:24}}><span className="badge">✅ Anti Nyotek</span><span className="badge">⏰ Timer Server</span><span className="badge">📱 HP & Laptop</span></div>
          <p style={{marginTop:40,fontSize:12,color:'#94a3b8'}}>Peserta: Username = NIK, Password = dari Panitia<br/>Pengawas / Admin: Username dari Panitia</p>
        </div>
        <form onSubmit={login} style={{padding:32}}>
          <h2 style={{marginTop:0}}>Masuk Akun</h2>
          <label className="label">USERNAME (NIK untuk Peserta)</label><input className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Contoh: 351501..." />
          <div style={{height:14}}/>
          <label className="label">PASSWORD</label><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••" />
          {err && <p style={{color:'#dc2626'}}>{err}</p>}
          <button className="btn" style={{width:'100%',marginTop:18}}>Masuk Dashboard →</button>
          <p style={{fontSize:12,color:'#64748b',textAlign:'center'}}>Lupa password? Hubungi Panitia di Balai Desa</p>
        </form>
      </div>
      <style>{`@media(max-width:768px){.login-grid{grid-template-columns:1fr !important}}`}</style>
    </div>
  )
}