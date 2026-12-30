import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import RoleSelectionPage from './pages/auth/RoleSelectionPage'
import LoginPage from './pages/auth/LoginPage'
import HomeownerDashboard from './pages/homeowner/Dashboard'
import CreateProject from './pages/homeowner/CreateProject'
import ProjectDetail from './pages/homeowner/ProjectDetail'
import FindContractor from './pages/homeowner/FindContractor'
import HomeownerProfile from './pages/homeowner/Profile'
import ContractorDashboard from './pages/contractor/Dashboard'
import ContractorProfile from './pages/contractor/ContractorProfile'
import MyBids from './pages/contractor/Bids'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import NotificationsPage from './pages/shared/NotificationsPage'
import ChatPage from './pages/shared/ChatPage'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth */}
        <Route path="/" element={<RoleSelectionPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Homeowner */}
        <Route path="/homeowner/dashboard" element={<HomeownerDashboard />} />
        <Route path="/homeowner/create-project" element={<CreateProject />} />
        <Route path="/homeowner/project/:projectId" element={<ProjectDetail />} />
        <Route path="/homeowner/find-contractor" element={<FindContractor />} />
        <Route path="/homeowner/notifications" element={<NotificationsPage />} />
        <Route path="/homeowner/profile" element={<HomeownerProfile />} />

        {/* Contractor */}
        <Route path="/contractor/dashboard" element={<ContractorDashboard />} />
        <Route path="/contractor/profile" element={<ContractorProfile />} />
        <Route path="/contractor/profile/:contractorId" element={<ContractorProfile />} />
        <Route path="/contractor/notifications" element={<NotificationsPage />} />
        <Route path="/contractor/bids" element={<MyBids />} />

        {/* Chat */}
        <Route path="/chat/:userId" element={<ChatPage />} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Fallback */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
