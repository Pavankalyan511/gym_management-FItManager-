import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Members from './pages/Members'
import Trainers from './pages/Trainers'
import Plans from './pages/Plans'
import Memberships from './pages/Memberships'
import Attendance from './pages/Attendance'
import TrainerRequests from './pages/TrainerRequests'
import Profile from './pages/Profile'
import SettingsPage from './pages/Settings'
import NotFound from './pages/NotFound'
import MembershipRequiredRoute from './routes/MembershipRequiredRoute'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/members" element={<Members />} />
              <Route path="/trainers" element={<Trainers />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/memberships" element={<Memberships />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route element={<MembershipRequiredRoute />}>
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/trainer-requests" element={<TrainerRequests />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
