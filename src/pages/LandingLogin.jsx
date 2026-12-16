import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export default function LandingLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  const login = async (e) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    const u = username.trim()
    const p = password.trim()
    if (!u || !p) { setErr('Username dan Password harus diisi!'); setLoading(false); return }

    const { data, error } = await supabase.from('users').select('*').eq('username', u).eq('password', p).maybeSingle()
    if (error) { setErr('Error: ' + error.message); setLoading(false); return }
    if (!data) { setErr('Username / Password salah!'); setLoading(false); return }

    // Ambil role, kalau di Supabase kolomnya masih kosong, anggap peserta
    const role = (data.role || data.peran || data.level || 'peserta').toLowerCase()
    const userDenganRole = { ...data, role }
    localStorage.setItem('cat_user', JSON.stringify(userDenganRole))
    localStorage.setItem('user', JSON.stringify(userDenganRole))

    // LEMPAR SESUAI ROLE
    if (role === 'admin') nav('/admin')
    else if (role === 'panitia') nav('/panitia')
    else nav('/dashboard')
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
      <form onSubmit={login} style={{ background: '#fff', padding: 28, borderRadius: 16, width: '100%', maxWidth: 400 }}>
        <h2 style={{ margin: 0 }}>Masuk Akun</h2>
        <p style={{ fontSize: 13, color: '#666' }}>CAT Desa - Admin / Panitia / Peserta</p>
        <label style={{ fontSize: 12, fontWeight: 700 }}>USERNAME / NIK</label>
        <input style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, marginBottom: 12, marginTop: 4, boxSizing: 'border-box' }} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin / panitia / NIK" />
        <label style={{ fontSize: 12, fontWeight: 700 }}>PASSWORD</label>
        <input style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, marginTop: 4, boxSizing: 'border-box' }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
        {err && <p style={{ color: 'red', fontSize: 13, background: '#ffe4e4', padding: 10, borderRadius: 8 }}>{err}</p>}
        <button disabled={loading} style={{ width: '100%', padding: 12, marginTop: 12, background: '#4f46e5', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700 }}>{loading ? 'Memeriksa...' : 'Masuk →'}</button>
        <div style={{ fontSize: 11, color: '#888', textAlign: 'center', marginTop: 12, lineHeight: 1.6 }}>
          Admin: admin / admin123<br />Panitia: panitia / panitia123<br />Peserta: 3523091710750002 / 123456
        </div>
      </form>
    </div>
  )
}