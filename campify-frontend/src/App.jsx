import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/public/Landing'
import Login from './pages/public/Login'
import Register from './pages/public/Register'
import InstitutionDashboard from './pages/institution/Dashboard'
import InstitutionRequirements from './pages/institution/Requirements'
import PostRequirement from './pages/institution/PostRequirement'
import InstitutionRequirementDetail from './pages/institution/RequirementDetail'
import InstitutionProposals from './pages/institution/Proposals'
import LeaveRating from './pages/institution/LeaveRating'
import ProviderDashboard from './pages/provider/Dashboard'
import BrowseRequirements from './pages/provider/BrowseRequirements'
import ProviderRequirementDetail from './pages/provider/RequirementDetail'
import SubmitProposal from './pages/provider/SubmitProposal'
import MyProposals from './pages/provider/MyProposals'
import MyRatings from './pages/provider/MyRatings'
import Threads from './pages/shared/Threads'
import Chat from './pages/shared/Chat'
import Profile from './pages/shared/Profile'
import RoleRoute from './components/RoleRoute'

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Institution */}
      <Route path="/institution/dashboard" element={<RoleRoute role="institution"><InstitutionDashboard /></RoleRoute>} />
      <Route path="/institution/requirements" element={<RoleRoute role="institution"><InstitutionRequirements /></RoleRoute>} />
      <Route path="/institution/requirements/new" element={<RoleRoute role="institution"><PostRequirement /></RoleRoute>} />
      <Route path="/institution/requirements/:id" element={<RoleRoute role="institution"><InstitutionRequirementDetail /></RoleRoute>} />
      <Route path="/institution/requirements/:id/proposals" element={<RoleRoute role="institution"><InstitutionProposals /></RoleRoute>} />
      <Route path="/institution/proposals/:proposalId/rate" element={<RoleRoute role="institution"><LeaveRating /></RoleRoute>} />
      <Route path="/institution/threads" element={<RoleRoute role="institution"><Threads /></RoleRoute>} />
      <Route path="/institution/threads/:id" element={<RoleRoute role="institution"><Chat /></RoleRoute>} />
      <Route path="/institution/profile" element={<RoleRoute role="institution"><Profile /></RoleRoute>} />

      {/* Provider */}
      <Route path="/provider/dashboard" element={<RoleRoute role="provider"><ProviderDashboard /></RoleRoute>} />
      <Route path="/provider/requirements" element={<RoleRoute role="provider"><BrowseRequirements /></RoleRoute>} />
      <Route path="/provider/requirements/:id" element={<RoleRoute role="provider"><ProviderRequirementDetail /></RoleRoute>} />
      <Route path="/provider/proposals/new/:requirementId" element={<RoleRoute role="provider"><SubmitProposal /></RoleRoute>} />
      <Route path="/provider/proposals" element={<RoleRoute role="provider"><MyProposals /></RoleRoute>} />
      <Route path="/provider/ratings" element={<RoleRoute role="provider"><MyRatings /></RoleRoute>} />
      <Route path="/provider/threads" element={<RoleRoute role="provider"><Threads /></RoleRoute>} />
      <Route path="/provider/threads/:id" element={<RoleRoute role="provider"><Chat /></RoleRoute>} />
      <Route path="/provider/profile" element={<RoleRoute role="provider"><Profile /></RoleRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}