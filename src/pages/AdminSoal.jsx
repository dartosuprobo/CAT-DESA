import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import Layout from '../components/Layout.jsx'

// SESUAIKAN DENGAN TABEL ASLI: opsi_a, opsi_b, opsi_c, opsi_d, kunci_jawaban
const AWAL = { pertanyaan:'', kategori:'Umum', opsi_a:'', opsi_b:'', opsi_c:'', opsi_d:'', opsi_e:'', kunci_jawaban:'A' }

export default function AdminSoal(){
  const [soal,setSoal]=useState([])
  const [form,setForm]=useState(AWAL)
  const [editId,setEditId]=useState(null)
  const [cari,setCari]=useState('')
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)

  const load = async ()=>{
    const { data, error } = await supabase.from('soal').select('*').order('id')
    if(error) alert('Error load soal: '+error.message)
    setSoal(data||[]); setLoading(false)
  }
  useEffect(()=>{ load() },[])

  const simpan = async (e)=>{
    e.preventDefault()
    if(!form.pertanyaan || !form.opsi_a || !form.opsi_b || !form.opsi_c || !form.opsi_d){
      alert('Pertanyaan + Opsi A-D wajib diisi!'); return
    }
    setSaving(true)
    // Kalau kolom opsi_e / kategori gak ada di tabel kamu, hapus dari sini biar gak error
    const payload = { pertanyaan: form.pertanyaan, kategori: form.kategori, opsi_a: form.opsi_a, opsi_b: form.opsi_b, opsi_c: form.opsi_c, opsi_d: form.opsi_d, kunci_jawaban: form.kunci_jawaban }
    // Kalau tabel kamu gak punya opsi_e, jangan kirim opsi_e
    // Kalau punya, tambahkan: payload.opsi_e = form.opsi_e

    let res
    if(editId){ res = await supabase.from('soal').update(payload).eq('id',editId) }
    else { res = await supabase.from('soal').insert(payload) }

    if(res.error){ alert('Gagal simpan: '+res.error.message); setSaving(false); return }
    alert(editId ? 'Soal berhasil di-update!' : 'Soal berhasil ditambah!')
    setForm(AWAL); setEditId(null); setSaving(false); load()
  }

  const edit = (s)=>{
    setForm({ pertanyaan:s.pertanyaan, kategori:s.kategori||'Umum', opsi_a:s.opsi_a, opsi_b:s.opsi_b, opsi_c:s.opsi_c, opsi_d:s.opsi_d, opsi_e:s.opsi_e||'', kunci_jawaban:s.kunci_jawaban })
    setEditId(s.id); window.scrollTo({top:0,behavior:'smooth'})
  }

  const hapus = async (id)=>{
    if(!confirm('Hapus soal ini?')) return
    await supabase.from('soal').delete().eq('id',id); load()
  }

  const filtered = soal.filter(s=> (s.pertanyaan||'').toLowerCase().includes(cari.toLowerCase()))

  return (
    <Layout title="Kelola Soal Ujian">
      <div className="grid-3" style={{marginBottom:14}}>
        <div className="card"><b style={{fontSize:28}}>{soal.length}</b><br/><span style={{color:'#64748b'}}>Total Soal</span></div>
        <div className="card"><b style={{fontSize:20}}>Kunci: A:{soal.filter(s=>s.kunci_jawaban==='A').length} B:{soal.filter(s=>s.kunci_jawaban==='B').length} C:{soal.filter(s=>s.kunci_jawaban==='C').length} D:{soal.filter(s=>s.kunci_jawaban==='D').length}</b><br/><span style={{color:'#64748b'}}>Di foto kamu semua A, harusnya disebar biar gak ketebak</span></div>
        <div className="card"><b style={{fontSize:20}}>{soal.length>=100 ? '✅ Sudah 100' : `Kurang ${100-soal.length} soal`}</b><br/><span style={{color:'#64748b'}}>Target 100 Soal</span></div>
      </div>

      <form onSubmit={simpan} className="card" style={{marginBottom:14}}>
        <h3 style={{marginTop:0}}>{editId ? `✏️ Edit Soal #${editId}` : '➕ Tambah Soal Baru'}</h3>
        <label className="label">Kategori</label>
        <input className="input" value={form.kategori} onChange={e=>setForm({...form,kategori:e.target.value})} placeholder="Umum / Agama / Matematika" />
        <div style={{height:10}} />
        <label className="label">Pertanyaan</label>
        <textarea className="input" rows="3" value={form.pertanyaan} onChange={e=>setForm({...form,pertanyaan:e.target.value})} />
        <div style={{height:10}} />
        <div className="grid-2">
          {['a','b','c','d'].map(h=>(
            <div key={h}>
              <label className="label">Opsi {h.toUpperCase()}</label>
              <input className="input" value={form[`opsi_${h}`]} onChange={e=>setForm({...form,[`opsi_${h}`]:e.target.value})} />
            </div>
          ))}
        </div>
        <div style={{height:10}} />
        <label className="label">Kunci Jawaban</label>
        <div style={{display:'flex',gap:8}}>
          {['A','B','C','D'].map(k=>(
            <button type="button" key={k} onClick={()=>setForm({...form,kunci_jawaban:k})} style={{padding:'10px 18px',borderRadius:10,border:'1px solid #e2e8f0',background: form.kunci_jawaban===k ? '#4f46e5':'#fff',color: form.kunci_jawaban===k ? '#fff':'#0f172a',fontWeight:700}}>{k}</button>
          ))}
        </div>
        <div style={{display:'flex',gap:8,marginTop:16}}>
          <button className="btn" disabled={saving}>{saving ? 'Menyimpan...' : editId ? '💾 Update Soal' : '➕ Simpan Soal'}</button>
          {editId && <button type="button" className="btn btn-ghost" onClick={()=>{setForm(AWAL); setEditId(null)}}>Batal Edit</button>}
        </div>
      </form>

      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',gap:10,marginBottom:12,flexWrap:'wrap'}}>
          <h3 style={{margin:0}}>Daftar Soal ({filtered.length})</h3>
          <input className="input" style={{maxWidth:280}} placeholder="🔍 Cari soal..." value={cari} onChange={e=>setCari(e.target.value)} />
        </div>
        {loading ? <p>Memuat...</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>No</th><th>Pertanyaan</th><th>Kunci</th><th>Aksi</th></tr></thead>
              <tbody>
                {filtered.map((s,i)=>(
                  <tr key={s.id}>
                    <td>{i+1}</td>
                    <td><b>{s.pertanyaan}</b><br/><small style={{color:'#64748b'}}>A. {s.opsi_a} | B. {s.opsi_b} | C. {s.opsi_c} | D. {s.opsi_d}</small></td>
                    <td><span className="badge">{s.kunci_jawaban}</span></td>
                    <td style={{whiteSpace:'nowrap'}}><button className="btn btn-ghost" onClick={()=>edit(s)}>✏️ Edit</button> <button className="btn btn-red" onClick={()=>hapus(s.id)}>🗑</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}