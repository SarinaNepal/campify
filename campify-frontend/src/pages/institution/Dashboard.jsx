import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'

export default function InstitutionDashboard() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome, {user?.full_name}
        </h1>
        <p className="text-gray-500 mt-1">Institution Dashboard</p>
      </div>
    </div>
  )
}