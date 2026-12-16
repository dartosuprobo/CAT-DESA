import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import Layout from '../components/Layout.jsx'

export default function Pengawas(){
  const [data,setData]=useState([])
  const [filter,setFilter]=useState('semua')
  const [cari,setCari]=useState('')
  const [loading,setLoading]=useState(true)
  const [auto,setAuto]=useState(true)

  const load = async ()=>{
    const { data } = await supabase.from('ujian').select(`*, peserta(nama,nik,gelombang)`).order('nilai',{ascending:false})
    setData(data||[]); setLoading(false)
  }

  useEffect(()=>{ load() },[])
  // Auto Refresh tiap 10 detik biar live
  useEffect(()=>{
    if(!auto) return
    const t = setInterval(load,10000)
    return ()=>clearInterval(t)
  },[auto])

  const exportExcel = ()=>{
    const header='No,Nama,NIK,Gelombang,Nilai,Status\n'
    const isi = filtered.map((r,i)=>`${i+1},"${r.peserta?.nama||''}",${r.peserta?.nik||''},${r.peserta?.gelombang||''},${r.nilai??0},${r.status}`).join('\n')
    const blob = new Blob(['\ufeff'+header+isi],{type:'text/csv'})
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='nilai-cat-desa.csv'; a.click()
  }

  const paksaDiskualifikasi = async (id,nama)=>{
    if(!confirm(`Diskualifikasi ${nama}? Ujian langsung terkunci.`)) return
    await supabase.from('ujian').update({status:'diskualifikasi',nilai:0}).eq('id',id); load()
  }

  const resetUjian = async (id,nama)=>{
    if(!confirm(`Reset ujian ${nama}? Jawaban & nilai akan dihapus, bisa ujian ulang.`)) return
    await supabase.from('ujian').update({status:'mengerjakan',nilai:0,jawaban:{},sisa_waktu:7200}).eq('id',id); load()
  }

  const filtered = data.filter(r=>{
    const cocokFilter = filter==='semua' ? true : filter==='lulus' ? (r.nilai>=60 && r.status==='selesai') : filter==='tidak-lulus' ? (r.nilai<60 && r.status==='selesai') : r.status===filter
    const cocokCari = (r.peserta?.nama||'').toLowerCase().includes(cari.toLowerCase()) || (r.peserta?.nik||'').includes(cari)
    return cocokFilter && cocokCari
  })

  const total=data.length
  const selesai=data.filter(d=>d.status==='selesai').length
  const lulus=data.filter(d=>d.status==='selesai' && d.nilai>=60).length
  const diskual=data.filter(d=>d.status==='diskualifikasi').length
  const mengerjakan=data.filter(d=>d.status==='mengerjakan').length

  if(loading) return <Layout title="Pantau Ujian"><p>Memuat...</p></Layout>

  return (
    <Layout title="Pantau Ujian Live">
      {/* STATISTIK */}
      <div className="grid-3" style={{marginBottom:14}}>
        <div className="card"><b style={{fontSize:26}}>{total}</b><br/>Total Peserta</div>
        <div className="card"><b style={{fontSize:26}}>{mengerjakan}</b><br/>⏳ Sedang Mengerjakan</div>
        <div className="card"><b style={{fontSize:26}}>{selesai}</b><br/>✅ Sudah Selesai</div>
        <div className="card" style={{borderColor:'#16a34a'}}><b style={{fontSize:26,color:'#16a34a'}}>{lulus} Lulus</b><br/><span style={{color:'#dc2626',fontWeight:700}}>{diskual} Diskualifikasi</span></div>
      </div>

      {/* TOOLBAR */}
      <div className="card" style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
        <input className="input" style={{flex:1,minWidth:160}} placeholder="🔍 Cari nama / NIK..." value={cari} onChange={e=>setCari(e.target.value)} />
        <select className="input" style={{maxWidth:180}} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="semua">Semua</option>
          <option value="mengerjakan">Sedang Mengerjakan</option>
          <option value="selesai">Sudah Selesai</option>
          <option value="lulus">Lulus (≥60)</option>
          <option value="tidak-lulus">Tidak Lulus</option>
          <option value="diskualifikasi">Diskualifikasi</option>
        </select>
        <button className="btn btn-ghost" onClick={load}>🔄 Refresh</button>
        <button className="btn" onClick={()=>setAuto(!auto)}>{auto ? '⏸ Matikan Auto Refresh' : '▶ Nyalakan Auto Refresh'}</button>
        <button className="btn btn-green" onClick={exportExcel}>⬇ Download Nilai</button>
      </div>

      {/* TABEL */}
      <div className="table-wrap">
        <table>
          <thead><tr><th>No</th><th>Nama / NIK</th><th>Gel.</th><th>Nilai</th><th>Status</th><th>Aksi Pengawas</th></tr></thead>
          <tbody>
            {filtered.map((r,i)=>(
              <tr key={r.id} style={r.status==='diskualifikasi' ? {background:'#fef2f2'} : {}}>
                <td>{i+1}</td>
                <td><b>{r.peserta?.nama||'-'}</b><br/><small style={{color:'#64748b'}}>{r.peserta?.nik||'-'}</small></td>
                <td><span className="badge">{r.peserta?.gelombang||'-'}</span></td>
                <td><b style={{color: r.nilai>=60 ? '#16a34a':'#dc2626',fontSize:18}}>{r.nilai??0}</b></td>
                <td>{r.status==='diskualifikasi' ? <span className="badge badge-red">❌ DISKUALIFIKASI</span> : r.status==='selesai' ? (r.nilai>=60 ? <span className="badge badge-green">✅ LULUS</span> : <span className="badge badge-red">❌ TIDAK LULUS</span>) : <span className="badge">⏳ MENGERJAKAN</span>}</td>
                <td style={{whiteSpace:'nowrap'}}>
                  {r.status!=='diskualifikasi' && <button className="btn btn-red" onClick={()=>paksaDiskualifikasi(r.id,r.peserta?.nama)}>❌ Diskualifikasi</button>}{' '}
                  <button className="btn btn-ghost" onClick={()=>resetUjian(r.id,r.peserta?.nama)}>🔄 Reset</button>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan="6" style={{textAlign:'center',padding:20}}>Tidak ada data</td></tr>}
          </tbody>
        </table>
      </div>
      <p style={{fontSize:12,color:'#64748b'}}>Total tampil: {filtered.length} peserta • Auto refresh {auto ? 'ON (10 detik)' : 'OFF'} • Passing Grade: 60</p>
    </Layout>
  )
}