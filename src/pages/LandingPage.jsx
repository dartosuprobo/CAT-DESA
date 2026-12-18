import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

const input = { width: '100%', padding: 13, border: '1px solid #e2e8f0', borderRadius: 12, boxSizing: 'border-box', fontSize: 14, background: '#f8fafc', marginTop: 4 }
const label = { fontSize: 11, fontWeight: 800, color: '#475569', letterSpacing: 0.5 }

export default function LandingPage() {
  const nav = useNavigate()
  const [loading, setLoading] = useState(false)
  const [sukses, setSukses] = useState(null)
  const [form, setForm] = useState({
    lowongan: '', nama: '', nik: '', kk: '', tempat_lahir: '', tanggal_lahir: '',
    jenis_kelamin: 'Laki-laki', agama: 'Islam', status_perkawinan: 'Belum Menikah',
    pendidikan_terakhir: 'SMA/SMK', provinsi: 'Jawa Timur', kabupaten: 'Gresik',
    kecamatan: '', desa: '', dusun: '', alamat_lengkap: '', no_hp: '', email: ''
  })
  const set = (k, v) => setForm({ ...form, [k]: v })

  const daftar = async (e) => {
    e.preventDefault()
    if (!form.lowongan) return alert('Pilih Lowongan dulu!')
    if (!form.nama || !form.nik) return alert('Nama & NIK wajib diisi!')
    if (form.nik.length !== 16) return alert('NIK harus 16 digit!')
    if (!form.no_hp) return alert('No HP / WA wajib diisi!')
    if (!form.desa || !form.kecamatan) return alert('Desa & Kecamatan wajib diisi!')
    setLoading(true)

    // 1. Cek NIK sudah terdaftar belum
    const { data: cek } = await supabase.from('pendaftaran_peserta').select('id').eq('nik', form.nik).maybeSingle()
    if (cek) { alert('NIK ini sudah terdaftar! Silakan langsung Login pakai NIK kamu.'); setLoading(false); nav('/login'); return }

    // 2. Simpan ke pendaftaran_peserta
    const { error } = await supabase.from('pendaftaran_peserta').insert([form])
    if (error) { alert('Gagal daftar: ' + error.message); setLoading(false); return }

    // 3. Otomatis buatkan akun login, biar langsung bisa ujian
    const pass = form.nik.slice(-6)
    await supabase.from('users').insert([{ username: form.nik, password: pass, nama: form.nama, role: 'peserta' }])

    setSukses({ nama: form.nama, nik: form.nik, pass })
    setLoading(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (sukses) {
    return (
      <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ background: '#fff', maxWidth: 480, width: '100%', padding: 28, borderRadius: 24, textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: 52 }}>🎉</div>
          <h2 style={{ margin: '10px 0 6px' }}>Pendaftaran Berhasil!</h2>
          <p style={{ fontSize: 14, color: '#64748b' }}>Halo <b>{sukses.nama}</b>, data kamu sudah masuk ke panitia.<br />Akun ujian kamu sudah dibuat otomatis.</p>
          <div style={{ background: '#eff6ff', border: '2px dashed #2563eb', padding: 16, borderRadius: 14, margin: '16px 0', textAlign: 'left', fontSize: 14 }}>
            <div>Username / NIK: <b>{sukses.nik}</b></div>
            <div>Password: <b>{sukses.pass}</b> <span style={{ fontSize: 11, color: '#64748b' }}>(6 digit terakhir NIK)</span></div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>Screenshot / catat ini, jangan sampai hilang!</div>
          </div>
          <button onClick={() => nav('/login')} style={{ width: '100%', background: '#2563eb', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800, cursor: 'pointer' }}>Login Sekarang →</button>
          <button onClick={() => setSukses(null)} style={{ width: '100%', background: '#f1f5f9', border: 0, padding: 12, borderRadius: 14, fontWeight: 700, marginTop: 8, cursor: 'pointer' }}>Daftar Peserta Lain</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* HEADER */}
      <div style={{ background: '#fff', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ fontSize: 26 }}>🎓</span><div><b style={{ fontSize: 15 }}>CAT DESA</b><div style={{ fontSize: 11, color: '#64748b' }}>Seleksi Perangkat Desa • Gresik</div></div></div>
        <button onClick={() => nav('/login')} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 20px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>Login →</button>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '20px 16px 40px' }}>
        {/* HERO */}
        <div style={{ background: 'linear-gradient(135deg,#0f172a,#312e81,#2563eb)', color: '#fff', padding: 28, borderRadius: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 44 }}>🎓</div>
          <h1 style={{ margin: '10px 0 6px', fontSize: 26, lineHeight: 1.3 }}>Seleksi Perangkat Desa<br />Computer Assisted Test (CAT)</h1>
          <p style={{ opacity: 0.85, fontSize: 14, margin: '0 auto', maxWidth: 560 }}>Ujian online transparan, nilai langsung keluar, ranking otomatis. Daftar di bawah ini, akun langsung jadi, tidak perlu nunggu admin.</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>✅ Nilai Langsung Keluar</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>🏆 Ranking Otomatis</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>🔑 Wajib Token Panitia</span>
          </div>
          <button onClick={() => document.getElementById('form-daftar')?.scrollIntoView({ behavior: 'smooth' })} style={{ marginTop: 18, background: '#f59e0b', color: '#fff', border: 0, padding: '13px 24px', borderRadius: 14, fontWeight: 800, cursor: 'pointer' }}>📝 Daftar Sekarang — Gratis</button>
        </div>

        {/* CARA DAFTAR */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 14 }} className="grid-3-landing">
          <div style={{ background: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 28 }}>1️⃣</div><b style={{ fontSize: 13 }}>Isi Form Pendaftaran</b><p style={{ fontSize: 12, color: '#64748b' }}>Lengkapi NIK, Nama, Desa, Lowongan di bawah</p></div>
          <div style={{ background: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 28 }}>2️⃣</div><b style={{ fontSize: 13 }}>Login Pakai NIK</b><p style={{ fontSize: 12, color: '#64748b' }}>Password = 6 digit terakhir NIK kamu</p></div>
          <div style={{ background: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 28 }}>3️⃣</div><b style={{ fontSize: 13 }}>Masuk Ujian Pakai Token</b><p style={{ fontSize: 12, color: '#64748b' }}>Token dibagikan panitia saat ujian dimulai</p></div>
        </div>

        {/* FORM PENDAFTARAN */}
        <form id="form-daftar" onSubmit={daftar} style={{ background: '#fff', padding: 22, borderRadius: 24, marginTop: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>📝 Pendaftaran Peserta</h2>
          <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 16px' }}>Isi sesuai KTP. Yang bertanda * wajib diisi. Setelah daftar, akun langsung jadi.</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 14px' }} className="grid-form-landing">
            <div><div style={label}>LOWONGAN *</div><select value={form.lowongan} onChange={(e) => set('lowongan', e.target.value)} style={input}><option value="">-- Pilih Lowongan --</option><option>Perangkat Desa - Kaur Keuangan</option><option>Perangkat Desa - Kaur Umum</option><option>Perangkat Desa - Kasi Pemerintahan</option><option>Perangkat Desa - Kasi Kesejahteraan</option><option>Perangkat Desa - Kasi Pelayanan</option><option>Staff Desa</option><option>Kepala Dusun</option></select></div>
            <div><div style={label}>NAMA LENGKAP *</div><input value={form.nama} onChange={(e) => set('nama', e.target.value)} style={input} placeholder="Sesuai KTP" /></div>
            <div><div style={label}>NIK * (16 DIGIT)</div><input value={form.nik} onChange={(e) => set('nik', e.target.value.replace(/\D/g, ''))} style={input} placeholder="16 digit NIK" maxLength={16} /></div>
            <div><div style={label}>NO. KK</div><input value={form.kk} onChange={(e) => set('kk', e.target.value)} style={input} placeholder="No KK" /></div>
            <div><div style={label}>NO HP / WA *</div><input value={form.no_hp} onChange={(e) => set('no_hp', e.target.value)} style={input} placeholder="08xxxxxxxxxx" /></div>
            <div><div style={label}>EMAIL</div><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} style={input} placeholder="nama@email.com" /></div>
            <div><div style={label}>TEMPAT LAHIR</div><input value={form.tempat_lahir} onChange={(e) => set('tempat_lahir', e.target.value)} style={input} placeholder="Kota lahir" /></div>
            <div><div style={label}>TANGGAL LAHIR</div><input type="date" value={form.tanggal_lahir} onChange={(e) => set('tanggal_lahir', e.target.value)} style={input} /></div>
            <div><div style={label}>JENIS KELAMIN</div><select value={form.jenis_kelamin} onChange={(e) => set('jenis_kelamin', e.target.value)} style={input}><option>Laki-laki</option><option>Perempuan</option></select></div>
            <div><div style={label}>AGAMA</div><select value={form.agama} onChange={(e) => set('agama', e.target.value)} style={input}><option>Islam</option><option>Kristen Protestan</option><option>Kristen Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option></select></div>
            <div><div style={label}>STATUS PERKAWINAN</div><select value={form.status_perkawinan} onChange={(e) => set('status_perkawinan', e.target.value)} style={input}><option>Belum Menikah</option><option>Menikah</option><option>Cerai Hidup</option><option>Cerai Mati</option></select></div>
            <div><div style={label}>PENDIDIKAN TERAKHIR</div><select value={form.pendidikan_terakhir} onChange={(e) => set('pendidikan_terakhir', e.target.value)} style={input}><option>SMA/SMK</option><option>D3</option><option>S1</option><option>S2</option><option>MA</option></select></div>
            <div><div style={label}>PROVINSI</div><input value={form.provinsi} onChange={(e) => set('provinsi', e.target.value)} style={input} /></div>
            <div><div style={label}>KABUPATEN</div><input value={form.kabupaten} onChange={(e) => set('kabupaten', e.target.value)} style={input} /></div>
            <div><div style={label}>KECAMATAN *</div><input value={form.kecamatan} onChange={(e) => set('kecamatan', e.target.value)} style={input} placeholder="Kecamatan" /></div>
            <div><div style={label}>DESA *</div><input value={form.desa} onChange={(e) => set('desa', e.target.value)} style={input} placeholder="Desa" /></div>
            <div><div style={label}>DUSUN</div><input value={form.dusun} onChange={(e) => set('dusun', e.target.value)} style={input} placeholder="Dusun" /></div>
            <div><div style={label}>ALAMAT LENGKAP</div><textarea value={form.alamat_lengkap} onChange={(e) => set('alamat_lengkap', e.target.value)} style={{ ...input, minHeight: 60 }} placeholder="Jalan, RT/RW" /></div>
          </div>

          <div style={{ background: '#fef3c7', padding: 12, borderRadius: 12, fontSize: 12, color: '#92400e', marginTop: 14 }}>⚠️ Pastikan NIK benar! NIK dipakai untuk Login. Password kamu otomatis = <b>6 digit terakhir NIK</b>. Contoh NIK 352...123456 → Password <b>123456</b>.</div>
          <button disabled={loading} style={{ width: '100%', marginTop: 14, background: '#16a34a', color: '#fff', border: 0, padding: 15, borderRadius: 14, fontWeight: 800, fontSize: 15, cursor: 'pointer' }}>{loading ? 'Menyimpan...' : '✅ Daftar & Buat Akun'}</button>
          <p style={{ fontSize: 12, color: '#64748b', textAlign: 'center', margin: '10px 0 0' }}>Sudah daftar? <span onClick={() => nav('/login')} style={{ color: '#2563eb', fontWeight: 800, cursor: 'pointer' }}>Login di sini →</span></p>
        </form>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 16 }}>© CAT Desa • Panitia Seleksi Perangkat Desa • Data pendaftar langsung masuk ke dashboard Admin / Panitia</p>
      </div>
      <style>{`@media (max-width: 768px){ .grid-3-landing{ grid-template-columns: 1fr !important } .grid-form-landing{ grid-template-columns: 1fr !important } }`}</style>
    </div>
  )
}