import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function LandingPage() {
  const nav = useNavigate()
  const [openFaq, setOpenFaq] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const h = () => setScrolled(window.scrollY > 10); window.addEventListener('scroll', h); return () => window.removeEventListener('scroll', h) }, [])

  const fitur = [
    { icon: '📝', judul: 'Ujian Online 100 Soal', desc: 'TWK, TIU, TKP & Pengetahuan Desa. 120 menit, timer otomatis, hasil langsung keluar.', warna: '#2563eb' },
    { icon: '🔑', judul: 'Token Serempak', desc: 'Token dibuat admin, dibagikan saat ujian dimulai. Semua peserta mulai bareng, gak bisa nyontek duluan.', warna: '#16a34a' },
    { icon: '📊', judul: 'Hasil Real-Time', desc: 'Admin & panitia pantau siapa sudah ujian, nilai, lulus / belum, langsung dari dashboard.', warna: '#7c3aed' },
    { icon: '📝', judul: 'Pendaftaran Lengkap', desc: 'Form pendaftaran sesuai KTP/KK: NIK, KK, TTL, alamat lengkap sampai dusun.', warna: '#f59e0b' },
    { icon: '📱', judul: 'Bisa di HP & Laptop', desc: 'Tampilan menyesuaikan. Di HP ada navigasi bawah melayang, di laptop ada sidebar.', warna: '#06b6d4' },
    { icon: '🛡️', judul: 'Aman & Transparan', desc: 'Soal terkunci, kunci jawaban hanya admin yang tau. Nilai dihitung otomatis, gak bisa diubah manual.', warna: '#ef4444' },
  ]
  const langkah = [
    { no: '1', judul: 'Daftar', desc: 'Panitia daftarkan peserta lewat menu Pendaftaran dengan data KTP/KK.' },
    { no: '2', judul: 'Dapat Akun', desc: 'Peserta dapat akun login: Username = NIK, Password = 6 digit terakhir NIK.' },
    { no: '3', judul: 'Tunggu Token', desc: 'Di hari ujian, admin bagikan token gelombang lewat WA / lisan.' },
    { no: '4', judul: 'Ujian & Lihat Hasil', desc: 'Peserta ketik token, kerjakan 100 soal, nilai langsung muncul.' },
  ]
  const faq = [
    { q: 'Bagaimana cara login peserta?', a: 'Klik tombol Masuk, lalu login pakai Username = NIK kamu, Password = 6 digit terakhir NIK. Kalau belum punya akun, hubungi panitia untuk didaftarkan dulu.' },
    { q: 'Kapan token dibagikan?', a: 'Token hanya dibagikan panitia / admin saat ujian mau dimulai, biar semua peserta serempak. Token tidak ditampilkan di dashboard sebelum ujian.' },
    { q: 'Berapa soal & waktunya?', a: '100 soal, 120 menit (2 jam). Timer jalan otomatis. Kalau waktu habis, jawaban otomatis dikumpulkan.' },
    { q: 'Bisa ujian pakai HP?', a: 'Bisa. Tampilan sudah menyesuaikan HP, ada navigasi bawah melayang. Tapi pastikan sinyal stabil & baterai cukup.' },
  ]

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", background: '#f2f4ff', minHeight: '100vh', color: '#0f172a' }}>
      {/* NAVBAR */}
      <header style={{ position: 'sticky', top: 0, zIndex: 20, background: scrolled ? 'rgba(255,255,255,0.95)' : '#fff', backdropFilter: 'blur(10px)', boxShadow: scrolled ? '0 2px 16px rgba(0,0,0,0.06)' : 'none' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><div style={{ width: 40, height: 40, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🎓</div><div><div style={{ fontWeight: 900, fontSize: 16, lineHeight: 1 }}>CAT DESA</div><div style={{ fontSize: 10, color: '#64748b' }}>ONLINE EXAM PORTAL</div></div></div>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }} className="nav-links">
            <a href="#fitur" style={{ textDecoration: 'none', color: '#334155', fontSize: 13, fontWeight: 600 }}>Fitur</a>
            <a href="#cara" style={{ textDecoration: 'none', color: '#334155', fontSize: 13, fontWeight: 600 }}>Cara Ikut</a>
            <a href="#faq" style={{ textDecoration: 'none', color: '#334155', fontSize: 13, fontWeight: 600 }}>FAQ</a>
            <button onClick={() => nav('/login')} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '11px 22px', borderRadius: 20, fontWeight: 800, cursor: 'pointer', fontSize: 13 }}>Masuk →</button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '36px 20px 20px', display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 24, alignItems: 'center' }} className="hero-grid">
        <div>
          <span style={{ background: '#dcfce7', color: '#16a34a', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>● PENDAFTARAN & UJIAN DIBUKA</span>
          <h1 style={{ fontSize: 44, lineHeight: 1.05, fontWeight: 900, margin: '16px 0 12px' }}>Ujian Perangkat Desa<br /><span style={{ color: '#2563eb' }}>Cepat, Transparan,</span><br />Terpercaya.</h1>
          <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.7 }}>Platform ujian online untuk seleksi Perangkat Desa. Daftar dengan data KTP/KK, ujian 100 soal dengan token serempak, hasil langsung transparan — tanpa kertas, tanpa ribet.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
            <button onClick={() => nav('/login')} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '14px 24px', borderRadius: 14, fontWeight: 800, cursor: 'pointer', fontSize: 14 }}>Mulai Ujian →</button>
            <a href="#cara" style={{ background: '#fff', color: '#0f172a', padding: '14px 24px', borderRadius: 14, fontWeight: 700, textDecoration: 'none', fontSize: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>▶ Lihat Cara Ikut</a>
          </div>
          <div style={{ display: 'flex', gap: 24, marginTop: 24 }}>
            <div><b style={{ fontSize: 20 }}>100</b><div style={{ fontSize: 11, color: '#64748b' }}>Soal Ujian</div></div>
            <div><b style={{ fontSize: 20 }}>120 Menit</b><div style={{ fontSize: 11, color: '#64748b' }}>Waktu Pengerjaan</div></div>
            <div><b style={{ fontSize: 20 }}>100%</b><div style={{ fontSize: 11, color: '#64748b' }}>Transparan</div></div>
          </div>
        </div>
        <div style={{ background: 'linear-gradient(135deg,#1e40af,#2563eb,#06b6d4)', borderRadius: 24, padding: 22, color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ background: 'rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: 20, fontSize: 11 }}>LIVE • UJIAN BERJALAN</span><span>📡</span></div>
          <h2 style={{ margin: '18px 0 6px', fontSize: 22 }}>Selamat Datang di<br />CAT Desa 👋</h2>
          <p style={{ fontSize: 13, opacity: 0.9 }}>Siap menguji kemampuanmu? Pastikan NIK & token dari panitia sudah siap.</p>
          <div style={{ background: '#fff', color: '#0f172a', borderRadius: 16, padding: 16, marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>Contoh Tampilan Nilai</span><span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 8px', borderRadius: 20, fontWeight: 700 }}>🏆 Ranking #1</span></div>
            <div style={{ fontSize: 32, fontWeight: 900, margin: '8px 0 2px' }}>85 <span style={{ fontSize: 14, color: '#64748b' }}>/ 100</span></div>
            <div style={{ height: 10, background: '#e2e8f0', borderRadius: 20 }}><div style={{ width: '85%', height: '100%', background: '#16a34a', borderRadius: 20 }} /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 6 }}><span>Benar: 85 soal</span><span>Waktu: 98 menit</span></div>
          </div>
          <button onClick={() => nav('/login')} style={{ width: '100%', marginTop: 14, background: '#f59e0b', color: '#fff', border: 0, padding: 13, borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>Masuk Sebagai Peserta →</button>
        </div>
      </section>

      {/* FITUR */}
      <section id="fitur" style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 20px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 24, fontWeight: 900, margin: 0 }}>Kenapa Pakai CAT Desa?</h2>
        <p style={{ textAlign: 'center', color: '#64748b', fontSize: 13 }}>Semua kebutuhan seleksi perangkat desa dalam satu platform.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 18 }} className="fitur-grid">
          {fitur.map((f) => (
            <div key={f.judul} style={{ background: '#fff', padding: 20, borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
              <div style={{ width: 48, height: 48, background: f.warna + '1a', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{f.icon}</div>
              <h3 style={{ margin: '12px 0 6px', fontSize: 15 }}>{f.judul}</h3>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CARA IKUT */}
      <section id="cara" style={{ maxWidth: 1200, margin: '0 auto', padding: '10px 20px 28px' }}>
        <div style={{ background: '#0f172a', borderRadius: 24, padding: 28, color: '#fff' }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>Cara Ikut Ujian — 4 Langkah Mudah</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 18 }} className="langkah-grid">
            {langkah.map((l) => (
              <div key={l.no} style={{ background: 'rgba(255,255,255,0.08)', padding: 16, borderRadius: 16 }}>
                <div style={{ width: 36, height: 36, background: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{l.no}</div>
                <b style={{ display: 'block', marginTop: 10 }}>{l.judul}</b>
                <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.6 }}>{l.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ maxWidth: 800, margin: '0 auto', padding: '0 20px 28px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 22, fontWeight: 900 }}>Pertanyaan yang Sering Ditanyakan</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
          {faq.map((f, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 16, overflow: 'hidden' }}>
              <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} style={{ width: '100%', textAlign: 'left', background: 'none', border: 0, padding: '16px 18px', fontWeight: 700, cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>{f.q} <span>{openFaq === i ? '−' : '+'}</span></button>
              {openFaq === i && <p style={{ padding: '0 18px 16px', fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA BAWAH */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px 30px' }}>
        <div style={{ background: 'linear-gradient(135deg,#2563eb,#06b6d4)', borderRadius: 24, padding: 28, textAlign: 'center', color: '#fff' }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>Siap Mengikuti Ujian?</h2>
          <p style={{ opacity: 0.9, fontSize: 13 }}>Login sekarang dengan NIK kamu dan tunggu token dari panitia.</p>
          <button onClick={() => nav('/login')} style={{ background: '#fff', color: '#2563eb', border: 0, padding: '14px 28px', borderRadius: 14, fontWeight: 900, cursor: 'pointer', marginTop: 10 }}>Masuk Sekarang →</button>
        </div>
      </section>

      <footer style={{ textAlign: 'center', padding: '0 20px 24px', fontSize: 12, color: '#94a3b8' }}>© 2026 CAT Desa • Platform Ujian Online Perangkat Desa • Dibuat untuk seleksi yang transparan & terpercaya</footer>
      <style>{`@media (max-width: 768px){ .hero-grid, .fitur-grid, .langkah-grid{ grid-template-columns: 1fr !important } .nav-links a{ display:none } h1{ font-size: 32px !important } }`}</style>
    </div>
  )
}