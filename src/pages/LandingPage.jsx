import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

const input = { width: '100%', padding: '14px 16px', border: '1px solid #e2e8f0', borderRadius: 16, boxSizing: 'border-box', fontSize: 14, background: '#f8fafc', marginTop: 6, outline: 'none' }
const label = { fontSize: 11, fontWeight: 800, color: '#64748b', letterSpacing: 1 }

export default function LandingPage() {
  const nav = useNavigate()
  const [showDaftar, setShowDaftar] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sukses, setSukses] = useState(null)
  const [form, setForm] = useState({
    lowongan: '', nama: '', nik: '', kk: '', tempat_lahir: '', tanggal_lahir: '',
    jenis_kelamin: 'Laki-laki', agama: 'Islam', status_perkawinan: 'Belum Menikah',
    pendidikan_terakhir: 'SMA/SMK', provinsi: 'Jawa Timur', kabupaten: 'Gresik',
    kecamatan: '', desa: '', dusun: '', alamat_lengkap: '', no_hp: '', email: ''
  })
  const set = (k, v) => setForm({ ...form, [k]: v })
  const bukaDaftar = () => { setShowDaftar(true); setTimeout(() => document.getElementById('form-daftar')?.scrollIntoView({ behavior: 'smooth' }), 100) }

  const daftar = async (e) => {
    e.preventDefault()
    if (!form.lowongan) return alert('Pilih Lowongan dulu!')
    if (!form.nama || !form.nik) return alert('Nama & NIK wajib diisi!')
    if (form.nik.length !== 16) return alert('NIK harus 16 digit!')
    if (!form.no_hp) return alert('No HP / WA wajib diisi!')
    if (!form.desa || !form.kecamatan) return alert('Desa & Kecamatan wajib diisi!')
    setLoading(true)
    const { data: cek } = await supabase.from('pendaftaran_peserta').select('id').eq('nik', form.nik).maybeSingle()
    if (cek) { alert('NIK ini sudah terdaftar! Silakan langsung Login.'); setLoading(false); nav('/login'); return }
    const { error } = await supabase.from('pendaftaran_peserta').insert([form])
    if (error) { alert('Gagal daftar: ' + error.message); setLoading(false); return }
    const pass = form.nik.slice(-6)
    await supabase.from('users').insert([{ username: form.nik, password: pass, nama: form.nama, role: 'peserta' }])
    setSukses({ nama: form.nama, nik: form.nik, pass })
    setLoading(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (sukses) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#eef2ff,#fdf4ff,#fff7ed)', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)', maxWidth: 480, width: '100%', padding: 32, borderRadius: 28, textAlign: 'center', boxShadow: '0 20px 50px rgba(99,102,241,0.18)' }}>
          <div style={{ fontSize: 56 }}>🎉</div>
          <h2 style={{ margin: '10px 0 6px', fontSize: 22 }}>Pendaftaran Berhasil!</h2>
          <p style={{ fontSize: 14, color: '#64748b' }}>Halo <b style={{ color: '#0f172a' }}>{sukses.nama}</b>, akun kamu sudah dibuat otomatis.</p>
          <div style={{ background: 'linear-gradient(135deg,#eff6ff,#fdf4ff)', border: '2px dashed #6366f1', padding: 18, borderRadius: 18, margin: '18px 0', textAlign: 'left', fontSize: 14 }}>
            <div>Username / NIK: <b>{sukses.nik}</b></div>
            <div>Password: <b>{sukses.pass}</b> <span style={{ fontSize: 11, color: '#64748b' }}>(6 digit terakhir NIK)</span></div>
          </div>
          <button onClick={() => nav('/login')} style={{ width: '100%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', border: 0, padding: 15, borderRadius: 16, fontWeight: 800, cursor: 'pointer', boxShadow: '0 10px 25px rgba(99,102,241,0.35)' }}>Login Sekarang →</button>
          <button onClick={() => { setSukses(null); setShowDaftar(false) }} style={{ width: '100%', background: '#f1f5f9', border: 0, padding: 13, borderRadius: 16, fontWeight: 700, marginTop: 8, cursor: 'pointer' }}>Kembali ke Beranda</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', system-ui, sans-serif", color: '#0f172a', overflowX: 'hidden' }}>
      {/* ===== NAVBAR MODERN - GLASS ===== */}
      <div style={{ position: 'sticky', top: 12, zIndex: 30, margin: '0 12px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,0.7)', padding: '10px 14px', borderRadius: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 30px rgba(15,23,42,0.08)' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg,#6366f1,#a855f7,#ec4899)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: '0 8px 20px rgba(168,85,247,0.4)' }}>🎓</div>
            <div><b style={{ fontSize: 16, letterSpacing: -0.5 }}>CAT DESA</b><div style={{ fontSize: 11, color: '#64748b' }}>Seleksi Perangkat Desa • Gresik</div></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={bukaDaftar} style={{ background: '#0f172a', color: '#fff', border: 0, padding: '11px 18px', borderRadius: 14, fontWeight: 700, cursor: 'pointer' }}>📝 Daftar</button>
            <button onClick={() => nav('/login')} style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', border: 0, padding: '11px 18px', borderRadius: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 8px 20px rgba(99,102,241,0.35)' }}>Login →</button>
          </div>
        </div>
      </div>

      {/* ===== HERO MODERN ===== */}
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '28px 16px 0' }}>
        <div style={{ background: 'linear-gradient(135deg,#0f172a 0%,#312e81 45%,#6d28d9 80%,#db2777 100%)', borderRadius: 32, padding: '44px 28px', textAlign: 'center', position: 'relative', overflow: 'hidden', boxShadow: '0 25px 60px rgba(109,40,217,0.3)' }}>
          <div style={{ position: 'absolute', width: 220, height: 220, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', top: -80, right: -40 }} />
          <div style={{ position: 'absolute', width: 160, height: 160, background: 'rgba(245,158,11,0.35)', borderRadius: '50%', bottom: -60, left: -30 }} />
          <div style={{ position: 'relative' }}>
            <span style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', padding: '8px 16px', borderRadius: 100, fontSize: 12, color: '#fff', fontWeight: 700 }}>✨ PENDAFTARAN DIBUKA • 2026 • GRATIS</span>
            <h1 style={{ color: '#fff', fontSize: 34, lineHeight: 1.2, margin: '18px 0 10px', letterSpacing: -1 }}>Seleksi Perangkat Desa<br /><span style={{ background: 'linear-gradient(90deg,#fde68a,#f9a8d4,#c4b5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Ujian CAT Modern & Transparan</span></h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, maxWidth: 620, margin: '0 auto', lineHeight: 1.8 }}>Gak perlu nunggu lama. Daftar, login, ujian, nilai langsung keluar. Semua otomatis, semua transparan. Waktunya kamu mengabdi untuk desa.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 }}>
              <button onClick={bukaDaftar} style={{ background: '#fff', color: '#0f172a', border: 0, padding: '15px 26px', borderRadius: 16, fontWeight: 800, cursor: 'pointer', boxShadow: '0 12px 25px rgba(0,0,0,0.25)' }}>📝 Daftar Peserta Gratis →</button>
              <button onClick={() => nav('/login')} style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', padding: '15px 26px', borderRadius: 16, fontWeight: 800, cursor: 'pointer', backdropFilter: 'blur(8px)' }}>Login Peserta</button>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
              {['⚡ Nilai Langsung Keluar', '🏆 Ranking Otomatis', '🔑 Wajib Token', '💾 Auto-Save'].map((t) => <span key={t} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', padding: '7px 13px', borderRadius: 100, fontSize: 12, color: '#fff', backdropFilter: 'blur(8px)' }}>{t}</span>)}
            </div>
          </div>
        </div>

        {/* ===== FLOATING STATS ===== */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: -22, position: 'relative', zIndex: 2 }} className="grid-stats">
          {[
            ['100+', 'Soal Ujian', 'linear-gradient(135deg,#6366f1,#06b6d4)'],
            ['120', 'Menit Ujian', 'linear-gradient(135deg,#10b981,#22c55e)'],
            ['7', 'Formasi', 'linear-gradient(135deg,#f59e0b,#f97316)'],
            ['100%', 'Transparan', 'linear-gradient(135deg,#a855f7,#ec4899)'],
          ].map(([angka, lbl, grad]) => (
            <div key={lbl} style={{ background: '#fff', padding: 16, borderRadius: 20, textAlign: 'center', boxShadow: '0 15px 35px rgba(15,23,42,0.08)', border: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 26, fontWeight: 900, background: grad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{angka}</div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, letterSpacing: 0.5 }}>{lbl}</div>
            </div>
          ))}
        </div>

        {/* ===== KENAPA CAT - KARTU MODERN ===== */}
        <div style={{ marginTop: 28 }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}><span style={{ background: '#eef2ff', color: '#6366f1', padding: '6px 14px', borderRadius: 100, fontSize: 12, fontWeight: 800 }}>KENAPA CAT DESA?</span><h2 style={{ margin: '10px 0 6px', fontSize: 24, letterSpacing: -0.5 }}>Ujian Jaman Sekarang, Bukan Jaman Kertas</h2><p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>Semua serba otomatis, kamu fokus aja ngerjain soal.</p></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }} className="grid-3-modern">
            {[
              ['⚡', 'Nilai Detik Itu Juga', 'Begitu klik Selesai, nilai langsung muncul. Gak perlu nunggu panitia rekap 1 minggu.', '#eef2ff'],
              ['🧭', 'Navigasi 2 Kolom', 'Kiri soal, kanan nomor soal. Yang udah dijawab hijau, yang belum putih. Gampang dicek.', '#f0fdf4'],
              ['💾', 'Auto-Save Anti Panik', 'HP mati? Ke-refresh? Ke-klik sidebar? Jawaban & timer tetap tersimpan. Tinggal lanjut.', '#fef3c7'],
              ['🔄', 'Jawaban Bisa Diganti', 'Ragu? Klik pilihan lain langsung keganti. Atau hapus jawaban kalau mau dikosongin dulu.', '#fdf2f8'],
              ['📱', 'HP Aja Cukup', 'Gak perlu laptop, gak perlu install aplikasi. Buka browser di HP langsung bisa ujian.', '#eff6ff'],
              ['🔒', 'Token = Anti Curang', 'Tanpa token dari panitia, gak bisa masuk ujian. Ujian serempak, adil buat semua.', '#f5f3ff'],
            ].map(([icon, judul, desc, bg]) => (
              <div key={judul} style={{ background: '#fff', padding: 20, borderRadius: 22, border: '1px solid #f1f5f9', boxShadow: '0 8px 25px rgba(15,23,42,0.04)' }}>
                <div style={{ width: 48, height: 48, background: bg, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{icon}</div>
                <b style={{ fontSize: 15, display: 'block', marginTop: 12 }}>{judul}</b>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.7, margin: '6px 0 0' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== TAHAPAN - TIMELINE MODERN ===== */}
        <div style={{ marginTop: 28, background: '#0f172a', borderRadius: 28, padding: 26, color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', width: 200, height: 200, background: 'rgba(99,102,241,0.35)', borderRadius: '50%', top: -80, right: -40, filter: 'blur(40px)' }} />
          <div style={{ position: 'relative' }}>
            <span style={{ background: 'rgba(255,255,255,0.15)', padding: '6px 14px', borderRadius: 100, fontSize: 12, fontWeight: 700 }}>🗓️ ALURNYA GAMPANG BANGET</span>
            <h2 style={{ margin: '12px 0 16px', fontSize: 22 }}>4 Langkah Jadi Peserta</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }} className="grid-4-modern">
              {[
                ['01', 'Daftar Online', 'Isi form, akun langsung jadi. Username = NIK.'],
                ['02', 'Login', 'Masuk pakai NIK + 6 digit terakhir NIK.'],
                ['03', 'Ujian Pakai Token', 'Token dari panitia, kerjakan 100 soal 120 menit.'],
                ['04', 'Lihat Ranking', 'Nilai langsung keluar, ranking otomatis.'],
              ].map(([no, judul, desc]) => (
                <div key={judul} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', padding: 16, borderRadius: 20, backdropFilter: 'blur(8px)' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, background: 'linear-gradient(90deg,#fde68a,#f9a8d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{no}</div>
                  <b style={{ fontSize: 14 }}>{judul}</b>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, margin: '6px 0 0' }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===== LOWONGAN - PILL MODERN ===== */}
        <div style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}><div><span style={{ background: '#fef3c7', color: '#d97706', padding: '6px 14px', borderRadius: 100, fontSize: 12, fontWeight: 800 }}>💼 LOWONGAN</span><h2 style={{ margin: '10px 0 4px', fontSize: 22 }}>7 Formasi Dibuka</h2><p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>Pilih satu yang paling cocok sama kamu.</p></div><button onClick={bukaDaftar} style={{ background: '#0f172a', color: '#fff', border: 0, padding: '12px 20px', borderRadius: 14, fontWeight: 700, cursor: 'pointer' }}>Daftar Sekarang →</button></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }} className="grid-2-modern">
            {['Perangkat Desa - Kaur Keuangan', 'Perangkat Desa - Kaur Umum', 'Perangkat Desa - Kasi Pemerintahan', 'Perangkat Desa - Kasi Kesejahteraan', 'Perangkat Desa - Kasi Pelayanan', 'Staff Desa', 'Kepala Dusun'].map((l, i) => (
              <div key={l} onClick={bukaDaftar} style={{ background: '#fff', padding: '16px 18px', borderRadius: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', border: '1px solid #f1f5f9', boxShadow: '0 6px 20px rgba(15,23,42,0.03)' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span style={{ width: 40, height: 40, background: i % 2 === 0 ? '#eef2ff' : '#fef3c7', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📌</span><b style={{ fontSize: 14 }}>{l}</b></div>
                <span style={{ background: '#0f172a', color: '#fff', padding: '7px 12px', borderRadius: 100, fontSize: 12, fontWeight: 700 }}>Daftar →</span>
              </div>
            ))}
            <div onClick={bukaDaftar} style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', padding: '16px 18px', borderRadius: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: '#fff' }}><b style={{ fontSize: 14 }}>Masih Bingung Pilih?<br /><span style={{ fontSize: 12, opacity: 0.85, fontWeight: 400 }}>Daftar dulu, pilih nanti di form</span></b><span style={{ background: '#fff', color: '#0f172a', padding: '7px 12px', borderRadius: 100, fontSize: 12, fontWeight: 800 }}>Mulai →</span></div>
          </div>
        </div>

        {/* ===== SYARAT + CARA UJIAN - 2 KOLOM ===== */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 28 }} className="grid-2-modern">
          <div style={{ background: '#fff', padding: 22, borderRadius: 24, border: '1px solid #f1f5f9' }}>
            <b style={{ fontSize: 16 }}>📋 Syarat Peserta</b>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              {['WNI, usia 20 - 42 tahun', 'Pendidikan minimal SMA / SMK / MA', 'Ber-KTP & berdomisili di wilayah seleksi', 'Sehat jasmani & rohani', 'Tidak pernah dipidana penjara', 'Bersedia mengabdi penuh waktu di desa', 'Punya HP + internet untuk ujian'].map((s) => <div key={s} style={{ display: 'flex', gap: 10, fontSize: 13, background: '#f0fdf4', padding: '10px 12px', borderRadius: 12 }}><span style={{ color: '#16a34a' }}>✅</span>{s}</div>)}
            </div>
          </div>
          <div style={{ background: 'linear-gradient(180deg,#eef2ff,#fdf4ff)', padding: 22, borderRadius: 24, border: '1px solid #e0e7ff' }}>
            <b style={{ fontSize: 16 }}>📝 Cara Ujian (Gampang!)</b>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {['Login pakai NIK + password', 'Klik Start New Exam', 'Masukkan Token dari panitia', 'Kerjakan soal, bisa diganti / dihapus', 'Refresh aman, jawaban tersimpan', 'Klik Selesai → nilai langsung keluar'].map((s, i) => <div key={s} style={{ display: 'flex', gap: 10, fontSize: 13, background: '#fff', padding: '10px 12px', borderRadius: 12, alignItems: 'center' }}><span style={{ minWidth: 26, height: 26, background: '#0f172a', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800 }}>{i + 1}</span>{s}</div>)}
            </div>
          </div>
        </div>

        {/* ===== FAQ MODERN ===== */}
        <div style={{ marginTop: 28 }}>
          <h2 style={{ textAlign: 'center', fontSize: 22, margin: '0 0 14px' }}>❓ Sering Ditanyain</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }} className="grid-2-modern">
            {[
              ['Lupa password?', 'Password = 6 digit terakhir NIK. Contoh ...123456 → 123456.'],
              ['HP mati / ke-refresh pas ujian?', 'Aman! Jawaban & timer auto-save. Login lagi, lanjut dari soal terakhir.'],
              ['Bisa ujian 2x?', 'Tidak, 1x aja. Mau ulang? Hubungi panitia untuk reset.'],
              ['Token dari mana?', 'Hanya dari panitia saat ujian dimulai. Tanpa token gak bisa ujian.'],
            ].map(([q, a]) => <div key={q} style={{ background: '#fff', padding: 18, borderRadius: 20, border: '1px solid #f1f5f9' }}><b style={{ fontSize: 14 }}>{q}</b><p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.7, margin: '6px 0 0' }}>{a}</p></div>)}
          </div>
        </div>

        {/* ===== FORM PENDAFTARAN - MODERN GLASS ===== */}
        {showDaftar && (
          <form id="form-daftar" onSubmit={daftar} style={{ background: '#fff', padding: 26, borderRadius: 28, marginTop: 28, boxShadow: '0 20px 50px rgba(99,102,241,0.12)', border: '2px solid #e0e7ff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><span style={{ background: '#fef3c7', color: '#d97706', padding: '6px 12px', borderRadius: 100, fontSize: 12, fontWeight: 800 }}>📝 FORM PENDAFTARAN</span><h2 style={{ margin: '10px 0 4px', fontSize: 22 }}>Daftar Jadi Peserta</h2><p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Isi sesuai KTP. Setelah daftar, akun langsung jadi.</p></div><button type="button" onClick={() => setShowDaftar(false)} style={{ background: '#f1f5f9', border: 0, padding: '10px 14px', borderRadius: 12, fontWeight: 700, cursor: 'pointer' }}>✕</button></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 14px', marginTop: 18 }} className="grid-2-modern">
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
            <div style={{ background: 'linear-gradient(135deg,#fef3c7,#ffedd5)', padding: 14, borderRadius: 16, fontSize: 12, color: '#92400e', marginTop: 16 }}>⚠️ Password otomatis = <b>6 digit terakhir NIK</b>. Jangan lupa dicatat!</div>
            <button disabled={loading} style={{ width: '100%', marginTop: 16, background: 'linear-gradient(135deg,#6366f1,#a855f7)', color: '#fff', border: 0, padding: 16, borderRadius: 16, fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: '0 12px 25px rgba(139,92,246,0.35)' }}>{loading ? 'Menyimpan...' : '✅ Daftar & Buat Akun'}</button>
          </form>
        )}

        {/* ===== CTA BAWAH MODERN ===== */}
        <div style={{ background: 'linear-gradient(135deg,#0f172a,#4c1d95,#db2777)', borderRadius: 28, padding: 32, marginTop: 28, textAlign: 'center', color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', width: 180, height: 180, background: 'rgba(255,255,255,0.12)', borderRadius: '50%', top: -70, right: -30 }} />
          <div style={{ position: 'relative' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 24 }}>Siap Mengabdi Untuk Desa? 🇮🇩</h2>
            <p style={{ fontSize: 14, opacity: 0.85, margin: '0 0 20px' }}>Daftar sekarang, akun langsung jadi. Ujian tinggal nunggu token dari panitia.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={bukaDaftar} style={{ background: '#fff', color: '#0f172a', border: 0, padding: '14px 26px', borderRadius: 16, fontWeight: 800, cursor: 'pointer' }}>📝 Daftar Peserta</button>
              <button onClick={() => nav('/login')} style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', padding: '14px 26px', borderRadius: 16, fontWeight: 800, cursor: 'pointer' }}>Login →</button>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', margin: '20px 0 10px', lineHeight: 1.8 }}>
          <b style={{ color: '#334155' }}>CAT DESA • Seleksi Perangkat Desa</b><br />Kabupaten Gresik • Jawa Timur • © 2026 Panitia Seleksi
        </div>
      </div>

      {/* FLOATING BUTTON DAFTAR DI HP */}
      <button onClick={bukaDaftar} style={{ display: 'none' }} className="floating-daftar">📝 Daftar</button>
      <style>{`
        @media (max-width: 768px){
          .grid-stats{ grid-template-columns: repeat(2, 1fr) !important; margin-top: 12px !important }
          .grid-3-modern, .grid-4-modern, .grid-2-modern{ grid-template-columns: 1fr !important }
          .floating-daftar{ display: flex !important; position: fixed; bottom: 16px; right: 16px; z-index: 40; background: linear-gradient(135deg,#6366f1,#a855f7); color: #fff; border: 0; padding: 14px 20px; border-radius: 100px; font-weight: 800; box-shadow: 0 12px 25px rgba(139,92,246,0.4); align-items: center; gap: 6px; cursor: pointer; }
        }
      `}</style>
    </div>
  )
}