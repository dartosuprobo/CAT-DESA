import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function LandingLogin(){
  const [username,setUsername]=useState('')
  const [password,setPassword]=useState('')
  const [err,setErr]=useState('')
  const [loading,setLoading]=useState(false)
  const nav = useNavigate()

  const login = async (e)=>{
    e.preventDefault()
    setErr(''); setLoading(true)
    try{
      const u = username.trim()
      const p = password.trim()
      console.log('COBA LOGIN:', u)

      const { data, error } = await supabase.from('users')
        .select('*')
        .eq('username', u)
        .eq('password', p)
        .maybeSingle()

      console.log('HASIL LOGIN:', { data, error })

      if(error){ setErr('Error Supabase: ' + error.message); setLoading(false); return }
      if(!data){ setErr('Username / Password salah! Data tidak ketemu.'); setLoading(false); return }

      localStorage.setItem('cat_user', JSON.stringify(data))
      nav('/dashboard')
    }catch(e){ setErr('Error: ' + e.message) }
    setLoading(false)
  }

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:16,background:'linear-gradient(135deg,#4f46e5,#7c3aed)'}}>
      <form onSubmit={login} style={{background:'#fff',padding:28,borderRadius:16,width:'100%',maxWidth:400}}>
        <h2 style={{margin:0}}>Masuk Akun</h2>
        <p style={{fontSize:13,color:'#666'}}>Pakai NIK / Username + Password</p>
        <input style={{width:'100%',padding:12,border:'1px solid #ddd',borderRadius:10,marginBottom:10}} value={username} onChange={e=>setUsername(e.target.value)} placeholder="NIK / Username" />
        <input style={{width:'100%',padding:12,border:'1px solid #ddd',borderRadius:10}} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />
        {err && <p style={{color:'red',fontSize:13}}>{err}</p>}
        <button disabled={loading} style={{width:'100%',padding:12,marginTop:12,background:'#4f46e5',color:'#fff',border:0,borderRadius:10,fontWeight:700}}>
          {loading ? 'Memeriksa...' : 'Masuk →'}
        </button>
      </form>
    </div>
  )
}