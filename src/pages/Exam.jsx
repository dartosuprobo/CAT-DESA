import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Layout from '../components/Layout.jsx'

export default function Exam(){
  const navigate = useNavigate()
  const [soal, setSoal] = useState([])
  const [current, setCurrent] = useState(0)
  const [jawaban, setJawaban] = useState({})
  const [sisaDetik, setSisaDetik] = useState(120 * 60)
  const [pelanggaran, setPelanggaran] = useState(0)
  const [loading, setLoading] = useState(true)
  const ujianId = localStorage.getItem('ujian_id')
  const user = JSON.parse(localStorage.getItem('cat_user') || '{}')
  const nama = localStorage.getItem('peserta_nama') || user.nama || user.username || 'Peserta'
  const timerRef = useRef(null)
  const sudahSelesai = useRef(false)

  // 1. LOAD SOAL - SESUAI TABEL ASLI: opsi_a, kunci_jawaban
  useEffect(()=>{
    if(!ujianId){ navigate('/dashboard'); return }
    const load = async ()=>{
      const { data: soalData, error } = await supabase.from('soal').select('*').order('id')
      if(error){ alert('Gagal load soal: '+error.message); return }
      setSoal(soalData || [])
      const { data: ujian } = await supabase.from('ujian').select('jawaban, sisa_waktu, status').eq('id', ujianId).single()
      if(ujian?.status === 'selesai' || ujian?.status === 'diskualifikasi'){ navigate('/result'); return }
      if(ujian?.jawaban) setJawaban(ujian.jawaban)
      if(ujian?.sisa_waktu) setSisaDetik(ujian.sisa_waktu)
      setLoading(false)
    }
    load()
  },[])

  // 2. TIMER + AUTO SAVE
  useEffect(()=>{
    if(loading) return
    timerRef.current = setInterval(()=>{
      setSisaDetik(prev=>{
        if(prev <= 1){ clearInterval(timerRef.current); handleSelesai(true); return 0 }
        return prev - 1
      })
    },1000)
    const autoSave = setInterval(async ()=>{
      await supabase.from('ujian').update({ jawaban, sisa_waktu: sisaDetik }).eq('id', ujianId)
    },10000)
    return ()=>{ clearInterval(timerRef.current); clearInterval(autoSave) }
  },[loading, jawaban, sisaDetik])

  // 3. ANTI CHEAT
  useEffect(()=>{
    const tambah = ()=>{
      setPelanggaran(p=>{
        const baru = p + 1
        if(baru >= 3){ alert('DISKUALIFIKASI: 3x Pelanggaran!'); handleDiskualifikasi(); }
        else alert(`Peringatan ${baru}/3: Jangan pindah tab / keluar Full Screen!`)
        return baru
      })
    }
    const onVis = ()=>{ if(document.hidden) tambah() }
    const onBlur = ()=> tambah()
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('blur', onBlur)
    return ()=>{ document.removeEventListener('visibilitychange', onVis); window.removeEventListener('blur', onBlur) }
  },[])

  const pilihJawaban = (idSoal, huruf)=> setJawaban(prev=>({...prev, [idSoal]: huruf}))

  const handleDiskualifikasi = async ()=>{
    if(sudahSelesai.current) return; sudahSelesai.current = true
    clearInterval(timerRef.current)
    await supabase.from('ujian').update({ status:'diskualifikasi', nilai:0 }).eq('id', ujianId)
    navigate('/result')
  }

  const handleSelesai = async (auto=false)=>{
    if(sudahSelesai.current) return
    if(!auto && !confirm('Yakin selesai & kirim jawaban?')) return
    sudahSelesai.current = true
    clearInterval(timerRef.current)
    // HITUNG NILAI - PAKAI kunci_jawaban (BUKAN kunci)
    let benar = 0
    soal.forEach(s=>{ if(jawaban[s.id] === s.kunci_jawaban) benar++ })
    const nilai = soal.length ? Math.round((benar / soal.length) * 100) : 0
    await supabase.from('ujian').update({ jawaban, nilai, status:'selesai', sisa_waktu:0 }).eq('id', ujianId)
    if(document.exitFullscreen) document.exitFullscreen().catch(()=>{})
    navigate('/result')
  }

  const masukFullscreen = ()=>{ if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(()=>{}) }

  if(loading) return <Layout title="Ujian"><p>Memuat soal...</p></Layout>
  if(!soal.length) return <Layout title="Ujian"><div className="card"><p>Soal belum ada. Hubungi panitia.</p></div></Layout>

  const s = soal[current]
  const menit = Math.floor(sisaDetik / 60)
  const detik = sisaDetik % 60
  const terjawab = Object.keys(jawaban).length

  return (
    <Layout title="Ujian - CAT Desa">
      {/* HEADER */}
      <div className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:14}}>
        <div><b>{nama}</b> <span className="badge">{user.username}</span><br/><small style={{color:'#64748b'}}>Soal {current+1} dari {soal.length} • Terjawab: {terjawab} • Belum: {soal.length - terjawab}</small></div>
        <div style={{fontSize:26,fontWeight:900,color:'#dc2626'}}>⏰ {String(menit).padStart(2,'0')}:{String(detik).padStart(2,'0')}</div>
        <button className="btn btn-ghost" onClick={masukFullscreen}>⛶ Full Screen</button>
      </div>

      {pelanggaran > 0 && <div className="card" style={{background:'#fef3c7',borderColor:'#f59e0b',marginBottom:14,textAlign:'center'}}>⚠️ Pelanggaran: {pelanggaran}/3 — 3x = Diskualifikasi Otomatis</div>}

      {/* LAYOUT - LAPTOP: 2 KOLOM, HP: 1 KOLOM */}
      <div className="exam-layout">
        {/* KIRI: SOAL */}
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between'}}><b>Soal No. {current+1}</b><span className="badge">{s.kategori || 'Umum'}</span></div>
          <p style={{fontSize:17,lineHeight:1.6}}>{s.pertanyaan}</p>

          {/* PILIHAN - PAKAI opsi_a (BUKAN pilihan_a) */}
          {['A','B','C','D'].map(huruf=>{
            const key = `opsi_${huruf.toLowerCase()}`
            if(!s[key]) return null
            const aktif = jawaban[s.id] === huruf
            return (
              <label key={huruf} onClick={()=>pilihJawaban(s.id,huruf)} style={{display:'flex',gap:10,padding:13,border:'1px solid #e2e8f0',borderRadius:12,marginBottom:8,cursor:'pointer',background: aktif ? '#dbeafe':'#fff',borderColor: aktif ? '#4f46e5':'#e2e8f0'}}>
                <input type="radio" name={`soal-${s.id}`} checked={aktif} readOnly />
                <span><b>{huruf}.</b> {s[key]}</span>
              </label>
            )
          })}
          {/* Opsi E kalau ada */}
          {s.opsi_e && (
            <label onClick={()=>pilihJawaban(s.id,'E')} style={{display:'flex',gap:10,padding:13,border:'1px solid #e2e8f0',borderRadius:12,marginBottom:8,cursor:'pointer',background: jawaban[s.id]==='E' ? '#dbeafe':'#fff'}}>
              <input type="radio" name={`soal-${s.id}`} checked={jawaban[s.id]==='E'} readOnly /><span><b>E.</b> {s.opsi_e}</span>
            </label>
          )}

          <div style={{display:'flex',justifyContent:'space-between',gap:10,marginTop:18}}>
            <button className="btn btn-ghost" disabled={current===0} onClick={()=>setCurrent(current-1)}>← Sebelumnya</button>
            {current < soal.length - 1
              ? <button className="btn" onClick={()=>setCurrent(current+1)}>Berikutnya →</button>
              : <button className="btn btn-green" onClick={()=>handleSelesai(false)}>✅ SELESAI & KIRIM</button>}
          </div>
        </div>

        {/* KANAN: NAVIGASI NOMOR */}
        <div className="card" style={{height:'fit-content'}}>
          <b>Navigasi Soal</b>
          <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:6,margin:'12px 0'}}>
            {soal.map((item,i)=>(
              <button key={item.id} onClick={()=>setCurrent(i)} style={{padding:'9px 0',borderRadius:8,border:'1px solid #e2e8f0',cursor:'pointer',background: i===current ? '#4f46e5' : jawaban[item.id] ? '#dcfce7' : '#fff',color: i===current ? '#fff':'#0f172a',fontWeight:700}}>{i+1}</button>
            ))}
          </div>
          <button className="btn btn-green" style={{width:'100%'}} onClick={()=>handleSelesai(false)}>SELESAI & KIRIM</button>
          <p style={{fontSize:12,color:'#64748b',lineHeight:1.6}}>🟦 Biru = Sedang dibuka<br/>🟩 Hijau = Sudah dijawab<br/>⬜ Putih = Belum dijawab<br/>Klik nomor untuk lompat soal</p>
        </div>
      </div>

      <style>{`
        .exam-layout{display:block}
        @media(min-width:1024px){
          .exam-layout{display:grid;grid-template-columns:1fr 300px;gap:14px;align-items:start}
        }
      `}</style>
    </Layout>
  )
}