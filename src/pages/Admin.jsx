import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
export default function Admin() {
  const [data, setData] = useState([])
  const load = async () => {
    const { data } = await supabase.from('ujian').select(`nilai, status, pelanggaran, peserta(nama, nik, gelombang)`).order('nilai', { ascending: false })
    setData(data || [])
  }
  useEffect(() => { load(); const ch = supabase.channel('ujian-live').on('postgres_changes', { event: '*', schema: 'public', table: 'ujian' }, () => load()).subscribe(); return () => supabase.removeChannel(ch) }, [])
  const exportExcel = () => {
    let csv = 'Ranking,Nama,NIK,Gelombang,Nilai,Status,Pelanggaran\n'
    data.forEach((d, i) => { csv += `${i+1},${d.peserta?.nama},${d.peserta?.nik},${d.peserta?.gelombang},${d.nilai},${d.status},${d.pelanggaran}\n` })
    const blob = new Blob([csv], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hasil-cat-desa.csv'; a.click()
  }
  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard Panitia - Live</h2>
      <p>Total: {data.length} | Selesai: {data.filter(d => d.status === 'selesai').length}</p>
      <button onClick={exportExcel} style={{ padding: 10, background: '#16a34a', color: 'white', border: 'none', marginBottom: 15 }}>Download Excel Nilai</button>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th>Rank</th><th>Nama</th><th>NIK</th><th>Gelombang</th><th>Nilai</th><th>Status</th><th>Pelanggaran</th></tr></thead>
        <tbody>{data.map((d, i) => <tr key={i} style={{ background: d.pelanggaran >= 3 ? '#fecaca' : 'white' }}><td>{i+1}</td><td>{d.peserta?.nama}</td><td>{d.peserta?.nik}</td><td>{d.peserta?.gelombang}</td><td><b>{d.nilai}</b></td><td>{d.status}</td><td>{d.pelanggaran}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
