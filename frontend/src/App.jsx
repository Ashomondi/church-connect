import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'
import Home from './pages/public/Home'
import AboutChurch from './pages/public/AboutChurch'
import BranchDirectory from './pages/public/BranchDirectory'
import BranchDetails from './pages/public/BranchDetails'
import ChurchCalendar from './pages/public/ChurchCalendar'
import BranchCalendar from './pages/public/BranchCalendar'
import Events from './pages/public/Events'
import SermonLibrary from './pages/public/SermonLibrary'
import SermonDetails from './pages/public/SermonDetails'
import Announcements from './pages/public/Announcements'
import Login from './pages/public/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import BranchManagement from './pages/admin/BranchManagement'
import EventManagement from './pages/admin/EventManagement'
import SermonManagement from './pages/admin/SermonManagement'
import AnnouncementManagement from './pages/admin/AnnouncementManagement'
import UserManagement from './pages/admin/UserManagement'
import FacebookSettings from './pages/admin/FacebookSettings'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutChurch />} />
          <Route path="/branches" element={<BranchDirectory />} />
          <Route path="/branches/:branchId" element={<BranchDetails />} />
          <Route path="/calendar" element={<ChurchCalendar />} />
          <Route path="/branches/:branchId/calendar" element={<BranchCalendar />} />
          <Route path="/events" element={<Events />} />
          <Route path="/sermons" element={<SermonLibrary />} />
          <Route path="/sermons/:sermonId" element={<SermonDetails />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/login" element={<Login />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="branches" element={<BranchManagement />} />
          <Route path="events" element={<EventManagement />} />
          <Route path="sermons" element={<SermonManagement />} />
          <Route path="announcements" element={<AnnouncementManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="facebook" element={<FacebookSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
