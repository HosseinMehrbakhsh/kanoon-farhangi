import { Routes, Route } from 'react-router-dom'
import MainLayout from "./layouts/MainLayout"
import Home from "./pages/Home"
import Clubs from "./pages/Clubs"
import SingleClub from "./pages/SingleClub"
import Activities from './pages/Activities'
import SingleActivity from './pages/SingleActivity'
import AdminLogin from './pages/AdminLogin'
import AdminPlaceholder from './pages/AdminPlaceholder'
import AdminClubs from './pages/AdminClubs'
import AdminActivities from './pages/AdminActivities'
import ProtectedAdminRoute from './components/ProtectedAdminRoute'

function App() {

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/clubs" element={<Clubs />} />
        <Route path="/singleClub" element={<SingleClub />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="/singleActivity" element={<SingleActivity />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<ProtectedAdminRoute />}>
        <Route index element={<AdminPlaceholder />} />
        <Route path="clubs" element={<AdminClubs />} />
        <Route path="activities" element={<AdminActivities />} />
      </Route>
    </Routes>
  )
}

export default App
