import { useNavigate } from 'react-router-dom'

export default function LandingPage() {
  const nav = useNavigate()
  return (
    <div style={{ minHeight: '100vh', background: '#f2f4ff', fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* HEADER */}
      <div style={{ background: '#fff', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 26 }}>🎓</span>
          <div><b style={{ fontSize: 15 }}>CAT DESA</b><div style={{ fontSize: 11, color: '#64748b' }}>Seleksi Perangkat Desa • Gresik</div></div>
        </div>
        <button onClick={() => nav('/login')} style={{ background: '#2563eb', color: '#fff', border: 0, padding: '10px 20px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>Login →</button>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '20px 16px 40px' }}>
        {/* HERO */}
        <div style={{ background: 'linear-gradient(135deg,#0f172a,#312e81,#2563eb)', color: '#fff', padding: 28, borderRadius: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 44 }}>🎓</div>
          <h1 style={{ margin: '10px 0 6px', fontSize: 26, lineHeight: 1.3 }}>Seleksi Perangkat Desa<br />Computer Assisted Test (CAT)</h1>
          <p style={{ opacity: 0.85, fontSize: 14, margin: '0 auto', maxWidth: 560 }}>Ujian online transparan, nilai langsung keluar, ranking otomatis.</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>✅ Nilai Langsung Keluar</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>🏆 Ranking Otomatis</span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 20, fontSize: 12 }}>🔑 Wajib Token Panitia</span>
          </div>
          <button onClick={() => nav('/login')} style={{ marginTop: 18, background: '#f59e0b', color: '#fff', border: 0, padding: '13px 24px', borderRadius: 14, fontWeight: 800, cursor: 'pointer' }}>Login Untuk Ujian →</button>
        </div>

        {/* 3 LANGKAH */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 14 }} className="grid-3-landing">
          <div style={{ background: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 28 }}>1️⃣</div><b style={{ fontSize: 13 }}>Login Pakai NIK</b><p style={{ fontSize: 12, color: '#64748b' }}>Akun dibuatkan panitia / admin</p></div>
          <div style={{ background: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 28 }}>2️⃣</div><b style={{ fontSize: 13 }}>Masuk Pakai Token</b><p style={{ fontSize: 12, color: '#64748b' }}>Token dibagikan panitia saat ujian dimulai</p></div>
          <div style={{ background: '#fff', padding: 16, borderRadius: 18, textAlign: 'center' }}><div style={{ fontSize: 28 }}>3️⃣</div><b style={{ fontSize: 13 }}>Kerjakan & Lihat Nilai</b><p style={{ fontSize: 12, color: '#64748b' }}>Nilai langsung keluar + ranking otomatis</p></div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 16 }}>© CAT Desa • Panitia Seleksi Perangkat Desa</p>
      </div>
      <style>{`@media (max-width: 768px){ .grid-3-landing{ grid-template-columns: 1fr !important } }`}</style>
    </div>
  )
}