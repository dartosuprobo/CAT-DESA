{/* PROGRESS BAR */}
<div style={{ background: 'white', padding: '12px 16px', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid #e2e8f0' }}>
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
    <span>Soal {current + 1} dari {soal.length}</span>
    <span style={{ color: sisaDetik < 300 ? '#ef4444' : '#2563eb' }}>⏱️ {Math.floor(sisaDetik/60)}:{String(sisaDetik%60).padStart(2,'0')}</span>
  </div>
  <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
    <div style={{ width: `${(dijawabCount / soal.length)*100}%`, height: '100%', background: '#22c55e', transition: '.3s' }} />
  </div>
  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>✅ Sudah dijawab: {dijawabCount} / {soal.length}</div>
</div>

{/* NAVIGASI BAWAH UJIAN */}
<div className="exam-bottom">
  <button className="btn-ghost" style={{ flex: 1 }} onClick={prev} disabled={current === 0}>← Sebelumnya</button>
  <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setShowPeta(!showPeta)}>🗺️ Peta Soal</button>
  {current === soal.length - 1
    ? <button className="btn-primary" style={{ flex: 1, background: '#22c55e' }} onClick={selesai}>✅ Selesai</button>
    : <button className="btn-primary" style={{ flex: 1 }} onClick={next}>Selanjutnya →</button>
  }
</div>