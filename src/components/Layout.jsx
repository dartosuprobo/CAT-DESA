import { NavLink, useNavigate } from 'react-router-dom'
export default function Layout({children, title}){
  const user = JSON.parse(localStorage.getItem('cat_user') || '{}')
  const nav = useNavigate()
  const logout = ()=>{ localStorage.clear(); nav('/') }
  const menus = {
    peserta:[{to:'/dashboard',label:'🏠 Dashboard'},{to:'/exam',label:'📝 Ujian'}],
    pengawas:[{to:'/dashboard',label:'🏠 Dashboard'},{to:'/pengawas',label:'👀 Pantau Ujian'}],
    admin:[{to:'/dashboard',label:'🏠 Dashboard'},{to:'/admin-soal',label:'📚 Kelola Soal'},{to:'/pengawas',label:'👀 Pantau & Nilai'}]
  }[user.role] || []
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">CAT<span>DESA</span><div style={{fontSize:12,color:'#94a3b8'}}>Senori • Tuban • 2026</div></div>
        {menus.map(m=><NavLink key={m.to} to={m.to} className={({isActive})=>isActive?'active':''}>{m.label}</NavLink>)}
        <div className="user-box"><b>{user.username}</b><br/><small style={{color:'#94a3b8'}}>{user.role} • {user.nama}</small><button onClick={logout} style={{marginTop:10}}>🚪 Keluar</button></div>
      </aside>
      <main className="main"><h1 style={{margin:'0 0 14px'}}>{title}</h1>{children}</main>
      <nav className="bottom-nav">
        {menus.map(m=><NavLink key={m.to} to={m.to} className={({isActive})=>isActive?'active':''}><span>{m.label.split(' ')[0]}</span>{m.label.split(' ')[1]||'Menu'}</NavLink>)}
        <a onClick={logout}><span>🚪</span>Keluar</a>
      </nav>
    </div>
  )
}