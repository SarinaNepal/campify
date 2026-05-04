import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link
          to={role ? `/${role}/dashboard` : '/login'}
          className="text-xl font-bold text-blue-600"
        >
          Campify
        </Link>

        {/* Links */}
        <div className="flex items-center gap-6 text-sm font-medium text-gray-600">

          {role === 'institution' && (
            <>
              <Link to="/institution/dashboard" className="hover:text-blue-600">
                Dashboard
              </Link>
              <Link to="/institution/requirements" className="hover:text-blue-600">
                Requirements
              </Link>
              <Link to="/institution/threads" className="hover:text-blue-600">
                Messages
              </Link>
              <Link to="/institution/profile" className="hover:text-blue-600">
                Profile
              </Link>
            </>
          )}

          {role === 'provider' && (
            <>
              <Link to="/provider/dashboard" className="hover:text-blue-600">
                Dashboard
              </Link>
              <Link to="/provider/requirements" className="hover:text-blue-600">
                Browse
              </Link>
              <Link to="/provider/proposals" className="hover:text-blue-600">
                My Proposals
              </Link>
              <Link to="/provider/threads" className="hover:text-blue-600">
                Messages
              </Link>
              <Link to="/provider/profile" className="hover:text-blue-600">
                Profile
              </Link>
            </>
          )}

        </div>

        {/* User + Logout */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {user?.full_name}
          </span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-600 font-medium"
          >
            Logout
          </button>
        </div>

      </div>
    </nav>
  )
}