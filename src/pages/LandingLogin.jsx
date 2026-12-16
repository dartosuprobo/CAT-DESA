import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'

// Bikin koneksi Supabase langsung di sini, biar gak salah jalur file lagi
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

    if (!u || !p) {
      setErr('Username dan Password harus diisi!')
      setLoading(false)
      return
    }

    // Cek dulu .env-nya kebaca apa enggak
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      setErr('ERROR: .env belum kebaca! Cek file .env dan restart npm run dev')
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', u)
      .eq('password', p)
      .maybeSingle()

    console.log('HASIL LOGIN:', { data, error })

    if (error) {
      // Ini yang bikin 401 kemarin, sekarang ditampilin jelas
      if (error.message.includes('Invalid API key') || error.code === '401') {
        setErr('Kunci Supabase SALAH (401). Copy ulang anon key dari Supabase > Settings > API ke .env, lalu restart.')
      } else {
        setErr('Error Supabase: ' + error.message)
      }
      setLoading(false)
      return
    }

    if (!data) {
      setErr('Username / Password salah! Data tidak ketemu di tabel users.')
      setLoading(false)
      return
    }

    // Kalau berhasil, simpan dan pindah ke dashboard
    localStorage.setItem('cat_user', JSON.stringify(data))
    nav('/dashboard')
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
      <form onSubmit={login} style={{ background: '#fff', padding: 28, borderRadius: 16, width: '100%', maxWidth: 400, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
        <h2 style={{ margin: 0, fontSize: 22 }}>Masuk Akun</h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4 }}>Pakai NIK / Username + Password</p>

        <label style={{ fontSize: 12, fontWeight: 700 }}>USERNAME / NIK</label>
        <input
          style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, marginBottom: 12, marginTop: 4, boxSizing: 'border-box' }}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Contoh: 3523091710750002 atau admin"
        />

        <label style={{ fontSize: 12, fontWeight: 700 }}>PASSWORD</label>
        <input
          style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 10, marginTop: 4, boxSizing: 'border-box' }}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contoh: 123456 atau admin123"
        />

        {err && <p style={{ color: 'red', fontSize: 13, background: '#ffe4e4', padding: 10, borderRadius: 8 }}>{err}</p>}

        <button
          disabled={loading}
          style={{ width: '100%', padding: 12, marginTop: 12, background: '#4f46e5', color: '#fff', border: 0, borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}
        >
          {loading ? 'Memeriksa...' : 'Masuk →'}
        </button>

        <p style={{ fontSize: 11, color: '#888', textAlign: 'center', marginTop: 12 }}>
          Admin: admin / admin123<br />
          Peserta: 3523091710750002 / 123456
        </p>
      </form>
    </div>
  )
}