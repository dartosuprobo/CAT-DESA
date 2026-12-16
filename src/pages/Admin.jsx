import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Admin() {
  const [data, setData] = useState([])
  const [filter, setFilter] = useState('semua')
  const [cari, setCari] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data } = await supabase.from('ujian').select(`*, peserta(nama, nik, gelombang)`).order('nilai', { ascending: false })
    setData(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const exportExcel = () => {
    const header = 'No,Nama,NIK,Gelombang,Nilai,Status\n'
    const isi = filtered.map((r, i) => `${i + 1},"${r.peserta?.nama || ''}",${r.peserta?.nik || ''},${r.peserta?.gelombang || ''},${r.nilai ?? 0},${r.status}`).join('\n')
    const blob = new Blob(['\ufeff' + header + isi], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nilai-cat-desa.csv'; a.click()
  }

  const filtered = data.filter(r => {
    const cocokFilter = filter === 'semua' ? true : filter === 'lulus' ? (r.nilai >= 60 && r.status === 'selesai') : filter === 'tidak-lulus' ? (r.nilai < 60 && r.status === 'selesai') : r.status === filter
    const cocokCari = (r.peserta?.nama || '').toLowerCase().includes(cari.toLowerCase()) || (r.peserta?.nik || '').includes(cari)
    return cocokFilter && cocokCari
  })

  const total = data.length
  const selesai = data.filter(d => d.status === 'selesai').length
  const lulus = data.filter(d => d.status === 'selesai' && d.nilai >= 60).length
  const diskual = data.filter(d => d.status === 'diskualifikasi').length

  if (loading) return <div className="cat-container"><p>Memuat dashboard...</p></div>

  return (
    <div className="cat-container">
      <h1 style={{ margin: '0 0 4px' }}>Dashboard Panitia - CAT Desa</h1>
      <p style={{ color: '#666', marginTop: 0 }}>Passing Grade: 60 | Jangan sebar link ini ke peserta</p>

      {/* KARTU STATISTIK - LAPTOP: 4 kolom, HP: 2 kolom */}
      <div className="stat-grid">
        <div className="stat"><b>{total}</b><span>Total Peserta</span></div>
        <div className="stat"><b>{selesai}</b><span>Sudah Selesai</span></div>
        <div className="stat hijau"><b>{lulus}</b><span>LULUS (≥60)</span></div>
        <div className="stat merah"><b>{diskual}</b><span>Diskualifikasi</span></div>
      </div>

      {/* FILTER */}
      <div className="admin-toolbar">
        <input placeholder="Cari nama / NIK..." value={cari} onChange={e => setCari(e.target.value)} />
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="semua">Semua</option>
          <option value="lulus">Lulus</option>
          <option value="tidak-lulus">Tidak Lulus</option>
          <option value="diskualifikasi">Diskualifikasi</option>
          <option value="mengerjakan">Sedang Mengerjakan</option>
        </select>
        <button onClick={load}>🔄 Refresh</button>
        <button onClick={exportExcel} className="btn-hijau">⬇ Download Excel (CSV)</button>
      </div>

      {/* TABEL - LAPTOP: Full, HP: Geser kanan-kiri */}
      <div className="table-wrap">
        <table>
          <thead><tr><th>No</th><th>Nama</th><th>NIK</th><th>Gel.</th><th>Nilai</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.id} className={r.status === 'diskualifikasi' ? 'row-merah' : ''}>
                <td>{i + 1}</td>
                <td><b>{r.peserta?.nama || '-'}</b></td>
                <td>{r.peserta?.nik || '-'}</td>
                <td>{r.peserta?.gelombang || '-'}</td>
                <td><b style={{ color: r.nilai >= 60 ? '#16a34a' : '#dc2626' }}>{r.nilai ?? 0}</b></td>
                <td>{r.status === 'diskualifikasi' ? '❌ DISKUALIFIKASI' : r.status === 'selesai' ? (r.nilai >= 60 ? '✅ LULUS' : '❌ TIDAK LULUS') : '⏳ MENGERJAKAN'}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan="6" style={{ textAlign: 'center', padding: 20 }}>Tidak ada data</td></tr>}
          </tbody>
        </table>
      </div>
      <p><small>Total tampil: {filtered.length} peserta</small></p>

      <style>{`
        .cat-container{width:100%;max-width:1200px;margin:0 auto;padding:12px}
        .stat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:12px 0}
        .stat{background:#fff;border:1px solid #ddd;border-radius:10px;padding:14px;display:flex;flex-direction:column}
        .stat b{font-size:26px}.stat span{color:#666;font-size:13px}
        .stat.hijau{border-color:#16a34a}.stat.merah{border-color:#dc2626}
        .admin-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
        .admin-toolbar input,.admin-toolbar select{padding:10px;border:1px solid #ddd;border-radius:8px;flex:1;min-width:140px}
        .admin-toolbar button{padding:10px 14px;border:1px solid #ddd;background:#fff;border-radius:8px;cursor:pointer;font-weight:700}
        .btn-hijau{background:#16a34a !important;color:#fff;border-color:#16a34a !important}
        .table-wrap{background:#fff;border:1px solid #ddd;border-radius:10px;overflow-x:auto}
        table{width:100%;border-collapse:collapse;min-width:650px}
        th,td{padding:10px 12px;border-bottom:1px solid #eee;text-align:left;white-space:nowrap}
        th{background:#f8fafc}
        .row-merah{background:#fef2f2}
        @media(min-width:1024px){
          .cat-container{padding:20px 24px}
          .stat-grid{grid-template-columns:repeat(4,1fr)}
          table{min-width:100%}
          th,td{white-space:normal}
        }
      `}</style>
    </div>
  )
}