import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [nik, setNik] = useState('')
  const [token, setToken] = useState('')
  const [tab, setTab] = useState('home')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async () => {
    if (!nik || !token) return alert('Isi NIK dan Token dulu!')
    setLoading(true)
    const { data: peserta } = await supabase.from('peserta').select('*').eq('nik', nik.trim()).eq('token', token.trim()).single()
    if (!peserta) { setLoading(false); return alert('NIK / Token Salah!') }
    let { data: ujian } = await supabase.from('ujian').select('*').eq('peserta_id', peserta.id).single()
    if (!ujian) { const { data: baru } = await supabase.from('ujian').insert({ peserta_id: peserta.id }).select().single(); ujian = baru }
    if (ujian.status === 'selesai') { setLoading(false); return alert('Kamu sudah selesai ujian!') }
    localStorage.setItem('peserta', JSON.stringify(peserta))
    localStorage.setItem('ujian_id', ujian.id)
    navigate('/exam')
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', paddingBottom: 20 }}>
      {/* HERO */}
      <div style={{ background: 'linear-gradient(135deg,#1e40af,#2563eb,#06b6d4)', color: 'white', padding: '28px 20px 30px', borderRadius: '0 0 28px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ background: 'rgba(255,255,255,.2)', padding: '6px 12px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>🏛️ DESA SENORI • 2026</span>
          <span style={{ background: '#22c55e', padding: '6px 10px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>● LIVE</span>
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.1, margin: '16px 0 8px' }}>CAT Perangkat<br/>Desa Senori</h1>
        <p style={{ opacity: .9, fontSize: 14 }}>Ujian seleksi yang jujur, cepat & transparan. Hasil langsung keluar.</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.15)', borderRadius: 14, padding: 12, textAlign: 'center' }}><b style={{ fontSize: 18 }}>200</b><div style={{ fontSize: 11 }}>Peserta</div></div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.15)', borderRadius: 14, padding: 12, textAlign: 'center' }}><b style={{ fontSize: 18 }}>100</b><div style={{ fontSize: 11 }}>Soal</div></div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.15)', borderRadius: 14, padding: 12, textAlign: 'center' }}><b style={{ fontSize: 18 }}>120</b><div style={{ fontSize: 11 }}>Menit</div></div>
        </div>
      </div>

      {/* TAB CONTENT */}
      <div style={{ padding: '16px' }}>
        {tab === 'home' && (
          <>
            <div className="card" style={{ border: '2px solid #2563eb' }}>
              <h3>🔐 Login Peserta</h3>
              <p style={{ fontSize: 13, color: '#64748b', margin: '6px 0 14px' }}>Masukkan NIK & Token dari panitia</p>
              <input className="input-modern" placeholder="NIK 16 digit" value={nik} onChange={e => setNik(e.target.value)} inputMode="numeric" />
              <input className="input-modern" placeholder="Token: CAT-DESA-2026" value={token} onChange={e => setToken(e.target.value)} />
              <button className="btn-primary" onClick={handleLogin}>{loading ? 'Memeriksa...' : '🚀 MULAI UJIAN'}</button>
            </div>
            <div className="card" style={{ marginTop: 14 }}>
              <h4>📚 Kisi-kisi Soal</h4>
              <div style={{ display: 'grid', gap: 8, marginTop: 10, fontSize: 14 }}>
                <div>🕌 Agama — 20 Soal</div>
                <div>🇮🇩 Bahasa Indonesia — 20 Soal</div>
                <div>🌍 Pengetahuan Umum — 20 Soal</div>
                <div>🛡️ Wawasan Kebangsaan — 20 Soal</div>
                <div>🏛️ Pemerintahan Desa — 20 Soal</div>
              </div>
            </div>
          </>
        )}
        {tab === 'info' && (
          <div className="card">
            <h3>📋 Tata Tertib</h3>
            <div style={{ display: 'grid', gap: 10, marginTop: 12, fontSize: 14, lineHeight: 1.5 }}>
              <div>1. Dilarang membuka aplikasi lain / browsing saat ujian</div>
              <div>2. Waktu 120 menit, otomatis selesai jika habis</div>
              <div>3. Jawaban bisa diubah sebelum klik Selesai</div>
              <div>4. Dilarang keluar / refresh, jawaban bisa hilang</div>
              <div>5. Jika HP mati / sinyal hilang, login lagi, jawaban tersimpan</div>
              <div>6. Hubungi panitia jika ada kendala teknis</div>
            </div>
          </div>
        )}
        {tab === 'jadwal' && (
          <div className="card">
            <h3>📅 Jadwal Ujian</h3>
            <div style={{ marginTop: 12, background: '#eff6ff', padding: 14, borderRadius: 12 }}>
              <b>Sesi 1 — Semua Peserta</b><br/>📍 Balai Desa Senori<br/>🕘 08.00 - 10.00 WIB<br/>👔 Pakaian rapi, bawa KTP / KK
            </div>
            <div style={{ marginTop: 12, fontSize: 13, color: '#64748b' }}>Datang 30 menit sebelum ujian untuk registrasi & pembagian token.</div>
          </div>
        )}
        {tab === 'bantuan' && (
          <div className="card">
            <h3>💬 Butuh Bantuan?</h3>
            <p style={{ fontSize: 14, marginTop: 8 }}>NIK / Token tidak bisa login?</p>
            <button className="btn-ghost" style={{ marginTop: 12 }} onClick={() => alert('Hubungi Panitia di Balai Desa Senori')}>📞 Hubungi Panitia</button>
            <button className="btn-ghost" style={{ marginTop: 10 }} onClick={() => alert('Pastikan NIK 16 digit tanpa spasi, Token: CAT-DESA-2026')}>❓ Kenapa NIK Salah?</button>
          </div>
        )}
      </div>

      {/* NAVIGASI BAWAH HP */}
      <div className="bottom-nav">
        <button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}><span className="icon">🏠</span>Beranda</button>
        <button className={tab === 'info' ? 'active' : ''} onClick={() => setTab('info')}><span className="icon">📋</span>Tata Tertib</button>
        <button className={tab === 'jadwal' ? 'active' : ''} onClick={() => setTab('jadwal')}><span className="icon">📅</span>Jadwal</button>
        <button className={tab === 'bantuan' ? 'active' : ''} onClick={() => setTab('bantuan')}><span className="icon">💬</span>Bantuan</button>
      </div>
    </div>
  )
}