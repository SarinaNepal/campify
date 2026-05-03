import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/public/Login'
import Register from './pages/public/Register'
import InstitutionDashboard from './pages/institution/Dashboard'
import InstitutionRequirements from './pages/institution/Requirements'
import PostRequirement from './pages/institution/PostRequirement'
import InstitutionRequirementDetail from './pages/institution/RequirementDetail'
import InstitutionProposals from './pages/institution/Proposals'
import ProviderDashboard from './pages/provider/Dashboard'
import BrowseRequirements from './pages/provider/BrowseRequirements'
import ProviderRequirementDetail from './pages/provider/RequirementDetail'
import SubmitProposal from './pages/provider/SubmitProposal'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Institution */}
      <Route path="/institution/dashboard" element={<RoleRoute role="institution"><InstitutionDashboard /></RoleRoute>} />
      <Route path="/institution/requirements" element={<RoleRoute role="institution"><InstitutionRequirements /></RoleRoute>} />
      <Route path="/institution/requirements/new" element={<RoleRoute role="institution"><PostRequirement /></RoleRoute>} />
      <Route path="/institution/requirements/:id" element={<RoleRoute role="institution"><InstitutionRequirementDetail /></RoleRoute>} />
      <Route path="/institution/requirements/:id/proposals" element={<RoleRoute role="institution"><InstitutionProposals /></RoleRoute>} />

      {/* Provider */}
      <Route path="/provider/dashboard" element={<RoleRoute role="provider"><ProviderDashboard /></RoleRoute>} />
      <Route path="/provider/requirements" element={<RoleRoute role="provider"><BrowseRequirements /></RoleRoute>} />
      <Route path="/provider/requirements/:id" element={<RoleRoute role="provider"><ProviderRequirementDetail /></RoleRoute>} />
      <Route path="/provider/proposals/new/:requirementId" element={<RoleRoute role="provider"><SubmitProposal /></RoleRoute>} />

      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  )
}