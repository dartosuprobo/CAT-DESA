import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingLogin from './pages/LandingLogin.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Exam from './pages/Exam.jsx'
import Result from './pages/Result.jsx'
import AdminSoal from './pages/AdminSoal.jsx'
import Pengawas from './pages/Pengawas.jsx'

export default function App(){
  const user = JSON.parse(localStorage.getItem('cat_user') || 'null')
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingLogin />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
        <Route path="/exam" element={user?.role==='peserta' ? <Exam /> : <Navigate to="/dashboard" />} />
        <Route path="/result" element={<Result />} />
        <Route path="/admin-soal" element={user?.role==='admin' ? <AdminSoal /> : <Navigate to="/dashboard" />} />
        <Route path="/pengawas" element={user?.role==='pengawas' || user?.role==='admin' ? <Pengawas /> : <Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}