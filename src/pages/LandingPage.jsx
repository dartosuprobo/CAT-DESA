import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
const input = { width: '100%', padding: 13, border: '1px solid #e2e8f0', borderRadius: 12, boxSizing: 'border-box', fontSize: 14, background: '#f8fafc', marginTop: 4 }
const label = { fontSize: 11, fontWeight: 800, color: '#475569', letterSpacing: 0.5 }
const section = { background: '#fff', padding: 24, borderRadius: 24, marginTop: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }
const btnKuning = { background: '#f59e0b', color: '#fff', border: 0, padding: '13px 26px', borderRadius: 14, fontWeight: 800, cursor: 'pointer', fontSize: 14 }
const btnBiru = { background: '#2563eb', color: '#fff', border: 0, padding: '13px 26px', borderRadius: 14, fontWeight: 800, cursor: 'pointer', fontSize: 14 }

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
      <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ background: '#fff', maxWidth: 480, width: '100%', padding: 28, borderRadius: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 52 }}>🎉</div>
          <h2 style={{ margin: '10px 0 6px' }}>Pendaftaran Berhasil!</h2>
          <p style={{ fontSize: 14, color: '#64748b' }}>Halo <b>{sukses.nama}</b>, akun kamu sudah dibuat otomatis.</p>
          <div style={{ background: '#eff6ff', border: '2px dashed #2563eb', padding: 16, borderRadius: 14, margin: '16px 0', textAlign: 'left', fontSize: 14 }}>
            <div>Username / NIK: <b>{sukses.nik}</b></div>
            <div>Password: <b>{sukses.pass}</b> <span style={{ fontSize: 11, color: '#64748b' }}>(6 digit terakhir NIK)</span></div>
          </div>
          <button onClick={() => nav('/login')} style={{ width: '100%', background: '#2563eb', color: '#fff', border: 0, padding: 14, borderRadius: 14, fontWeight: 800, cursor: 'pointer' }}>Login Sekarang →</button>
          <button onClick={() => { setSukses(null); setShowDaftar(false) }} style={{ width: '100%', background: '#f1f5f9', border: 0, padding: 12, borderRadius: 14, fontWeight: 700, marginTop: 8, cursor: 'pointer' }}>Kembali ke Beranda</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* ===== HEADER ===== */}
      <div style={{ background: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ fontSize: 26 }}>🎓</span><div><b style={{ fontSize: 15 }}>CAT DESA</b><div style={{ fontSize: 11, color: '#64748b' }}>Seleksi Perangkat Desa • Kabupaten Gresik</div></div></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={bukaDaftar} style={{ background: '#f59e0b', color: '#fff', border: 0, padding: '10px 18px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>📝 Daftar</button>
          <button onClick={() => nav('/login')} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 18px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>Login →</button>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '20px 16px 40px' }}>
        {/* ===== 1. HERO ===== */}
        <div style={{ background: 'linear-gradient(135deg,#0f172a,#312e81,#2563eb)', color: '#fff', padding: 32, borderRadius: 24, textAlign: 'center' }}>
          <span style={{ background: 'rgba(255,255,255,0.2)', padding: '6px 14px', borderRadius: 20, fontSize: 12 }}>📢 PENDAFTARAN DIBUKA • TAHUN 2026</span>
          <h1 style={{ margin: '14px 0 8px', fontSize: 28, lineHeight: 1.3 }}>Seleksi Perangkat Desa<br />Computer Assisted Test (CAT)</h1>
          <p style={{ opacity: 0.9, fontSize: 14, margin: '0 auto', maxWidth: 600, lineHeight: 1.7 }}>Seleksi yang transparan, adil, dan modern. Ujian berbasis komputer, nilai langsung keluar setelah ujian selesai, ranking otomatis tanpa rekayasa. Cocok untuk kamu yang ingin mengabdi untuk desa.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 20 }}>
            <button onClick={bukaDaftar} style={btnKuning}>📝 Daftar Peserta Sekarang</button>
            <button onClick={() => nav('/login')} style={{ ...btnBiru, background: '#fff', color: '#0f172a' }}>Login Peserta →</button>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>✅ Nilai Langsung Keluar</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>🏆 Ranking Otomatis</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>🔑 Wajib Token Panitia</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>💾 Jawaban Tersimpan Otomatis</span>
          </div>
        </div>

        {/* ===== 2. STATISTIK ===== */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 14 }} className="grid-4-landing">
          <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', color: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 24, fontWeight: 900 }}>100+</div><div style={{ fontSize: 11 }}>SOAL UJIAN</div></div>
          <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 24, fontWeight: 900 }}>120</div><div style={{ fontSize: 11 }}>MENIT WAKTU UJIAN</div></div>
          <div style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)', color: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 24, fontWeight: 900 }}>7</div><div style={{ fontSize: 11 }}>FORMASI LOWONGAN</div></div>
          <div style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 24, fontWeight: 900 }}>100%</div><div style={{ fontSize: 11 }}>TRANSPARAN</div></div>
        </div>

        {/* ===== 3. TENTANG CAT ===== */}
        <div style={section}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>ℹ️ Apa Itu CAT Desa?</h2>
          <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.8, margin: 0 }}>CAT (Computer Assisted Test) adalah sistem ujian seleksi perangkat desa berbasis komputer. Peserta mengerjakan soal langsung di HP / Laptop, jawaban tersimpan otomatis, dan nilai langsung muncul setelah klik <b>Selesai</b>. Tidak ada lagi kertas, tidak ada lagi nunggu lama, dan tidak ada lagi yang bisa main nilai di belakang — karena ranking diurutkan otomatis dari nilai tertinggi.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }} className="grid-2-landing">
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 14 }}><b>🎯 Keunggulan CAT</b><ul style={{ fontSize: 13, color: '#475569', lineHeight: 1.8, paddingLeft: 18 }}><li>Nilai keluar detik itu juga</li><li>Soal acak & jawaban bisa diganti</li><li>Refresh aman, jawaban tidak hilang</li><li>Navigasi soal 2 kolom, mudah dicek</li></ul></div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 14 }}><b>📱 Bisa Dikerjakan Di Mana Saja</b><ul style={{ fontSize: 13, color: '#475569', lineHeight: 1.8, paddingLeft: 18 }}><li>HP Android / iPhone</li><li>Laptop / Komputer</li><li>Cukup pakai browser + internet</li><li>Tidak perlu install aplikasi</li></ul></div>
          </div>
        </div>

        {/* ===== 4. TAHAPAN SELEKSI ===== */}
        <div style={section}>
          <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>🗓️ Tahapan Seleksi</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[['1️⃣', 'Pendaftaran Online', 'Isi form pendaftaran di bawah, akun langsung jadi. Username = NIK, Password = 6 digit terakhir NIK.'], ['2️⃣', 'Verifikasi Panitia', 'Panitia memeriksa berkas & NIK peserta. Pastikan data sesuai KTP.'], ['3️⃣', 'Ujian CAT (120 Menit)', 'Masuk dengan token dari panitia, kerjakan 100 soal, jawaban bisa diganti sebelum kumpul.'], ['4️⃣', 'Pengumuman Ranking', 'Nilai langsung keluar, ranking diurutkan dari nilai tertinggi. Peringkat 1 = pemenang.']].map(([no, judul, desc]) => (
              <div key={judul} style={{ display: 'flex', gap: 12, background: '#f8fafc', padding: 14, borderRadius: 14 }}><span style={{ fontSize: 24 }}>{no}</span><div><b style={{ fontSize: 14 }}>{judul}</b><div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{desc}</div></div></div>
            ))}
          </div>
        </div>

        {/* ===== 5. LOWONGAN ===== */}
        <div style={section}>
          <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>💼 Formasi Lowongan Yang Dibuka</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }} className="grid-2-landing">
            {['Perangkat Desa - Kaur Keuangan', 'Perangkat Desa - Kaur Umum', 'Perangkat Desa - Kasi Pemerintahan', 'Perangkat Desa - Kasi Kesejahteraan', 'Perangkat Desa - Kasi Pelayanan', 'Staff Desa', 'Kepala Dusun'].map((l) => (
              <div key={l} style={{ border: '1px solid #e2e8f0', padding: '12px 14px', borderRadius: 12, fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>📌 {l}</span><button onClick={bukaDaftar} style={{ background: '#fef3c7', border: '1px solid #f59e0b', padding: '6px 12px', borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>Daftar →</button></div>
            ))}
          </div>
          <button onClick={bukaDaftar} style={{ ...btnKuning, width: '100%', marginTop: 14 }}>📝 Daftar Untuk Lowongan Ini</button>
        </div>

        {/* ===== 6. SYARAT ===== */}
        <div style={section}>
          <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>📋 Persyaratan Peserta</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }} className="grid-2-landing">
            {['Warga Negara Indonesia (WNI)', 'Usia minimal 20 tahun, maksimal 42 tahun', 'Pendidikan minimal SMA / SMK / MA', 'Ber-KTP & berdomisili di wilayah seleksi', 'Sehat jasmani & rohani', 'Tidak pernah dipidana penjara', 'Bersedia mengabdi penuh waktu di desa', 'Memiliki HP / Laptop + internet untuk ujian'].map((s) => (
              <div key={s} style={{ fontSize: 13, background: '#f0fdf4', padding: '10px 12px', borderRadius: 10 }}>✅ {s}</div>
            ))}
          </div>
        </div>

        {/* ===== 7. CARA UJIAN ===== */}
        <div style={section}>
          <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>📝 Cara Mengerjakan Ujian</h2>
          <ol style={{ fontSize: 14, color: '#475569', lineHeight: 2, paddingLeft: 20, margin: 0 }}>
            <li>Login pakai NIK & password (6 digit terakhir NIK)</li>
            <li>Klik <b>Start New Exam</b> di dashboard peserta</li>
            <li>Masukkan <b>Token</b> yang dibagikan panitia saat ujian dimulai</li>
            <li>Kerjakan soal — kiri soal, kanan navigasi nomor soal</li>
            <li>Soal bisa dilewati, diganti, atau dihapus jawabannya</li>
            <li>Kalau ke-refresh / ke-klik sidebar, jawaban tetap tersimpan</li>
            <li>Klik <b>Selesai & Kumpulkan</b> → nilai langsung keluar</li>
          </ol>
        </div>

        {/* ===== 8. FAQ ===== */}
        <div style={section}>
          <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>❓ Tanya Jawab (FAQ)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12 }}><b style={{ fontSize: 13 }}>Q: Lupa password, gimana?</b><div style={{ fontSize: 13, color: '#64748b' }}>A: Password = 6 digit terakhir NIK kamu. Contoh NIK ...123456 → password 123456.</div></div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12 }}><b style={{ fontSize: 13 }}>Q: Kalau HP mati / refresh pas ujian?</b><div style={{ fontSize: 13, color: '#64748b' }}>A: Aman! Jawaban & timer tersimpan otomatis. Login lagi, lanjut dari soal terakhir.</div></div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12 }}><b style={{ fontSize: 13 }}>Q: Bisa ujian 2x?</b><div style={{ fontSize: 13, color: '#64748b' }}>A: Tidak, ujian hanya 1x. Kalau mau ujian ulang, hubungi panitia untuk reset.</div></div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12 }}><b style={{ fontSize: 13 }}>Q: Token dari mana?</b><div style={{ fontSize: 13, color: '#64748b' }}>A: Token hanya dibagikan panitia saat ujian dimulai. Tanpa token tidak bisa ujian.</div></div>
          </div>
        </div>

        {/* ===== FORM PENDAFTARAN - SEMBUNYI, MUNCUL KALAU KLIK TOMBOL DAFTAR ===== */}
        {showDaftar && (
          <form id="form-daftar" onSubmit={daftar} style={{ ...section, border: '2px solid #f59e0b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 style={{ margin: 0, fontSize: 20 }}>📝 Pendaftaran Peserta</h2><button type="button" onClick={() => setShowDaftar(false)} style={{ background: '#f1f5f9', border: 0, padding: '8px 12px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>✕ Tutup</button></div>
            <p style={{ fontSize: 13, color: '#64748b', margin: '6px 0 16px' }}>Isi sesuai KTP. Yang bertanda * wajib diisi. Setelah daftar, akun langsung jadi.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 14px' }} className="grid-2-landing">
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
            <div style={{ background: '#fef3c7', padding: 12, borderRadius: 12, fontSize: 12, color: '#92400e', marginTop: 14 }}>⚠️ Password otomatis = <b>6 digit terakhir NIK</b>.</div>
            <button disabled={loading} style={{ width: '100%', marginTop: 14, background: '#16a34a', color: '#fff', border: 0, padding: 15, borderRadius: 14, fontWeight: 800, fontSize: 15, cursor: 'pointer' }}>{loading ? 'Menyimpan...' : '✅ Daftar & Buat Akun'}</button>
          </form>
        )}

        {/* ===== CTA BAWAH ===== */}
        <div style={{ background: 'linear-gradient(135deg,#0f172a,#2563eb)', color: '#fff', padding: 26, borderRadius: 24, marginTop: 16, textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Siap Mengabdi Untuk Desa? 🇮🇩</h2>
          <p style={{ fontSize: 13, opacity: 0.9, margin: '0 0 16px' }}>Jangan sampai kelewatan. Daftar sekarang, akun langsung jadi, ujian tinggal nunggu token dari panitia.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={bukaDaftar} style={btnKuning}>📝 Daftar Peserta</button>
            <button onClick={() => nav('/login')} style={{ ...btnBiru, background: '#fff', color: '#0f172a' }}>Login →</button>
          </div>
        </div>

        {/* ===== FOOTER ===== */}
        <div style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 18, lineHeight: 1.8 }}>
          <b style={{ color: '#334155' }}>CAT DESA • Seleksi Perangkat Desa</b><br />
          Kabupaten Gresik • Provinsi Jawa Timur<br />
          © 2026 Panitia Seleksi Perangkat Desa • Data pendaftar langsung masuk ke dashboard Admin / Panitia
        </div>
      </div>
      <style>{`@media (max-width: 768px){ .grid-4-landing{ grid-template-columns: repeat(2, 1fr) !important } .grid-2-landing{ grid-template-columns: 1fr !important } }`}</style>
    </div>
  )
}