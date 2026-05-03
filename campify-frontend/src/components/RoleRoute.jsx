import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RoleRoute({ children, role }) {
  const { isAuthenticated, role: userRole } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" />
  if (userRole !== role) return <Navigate to={`/${userRole}/dashboard`} />
  return children
}