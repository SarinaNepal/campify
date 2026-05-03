import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { getRequirements } from '../../api/requirements'

export default function InstitutionRequirements() {
  const [requirements, setRequirements] = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')

  useEffect(() => {
    getRequirements()
      .then(res => setRequirements(res.data))
      .catch(() => setError('Failed to load requirements.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My Requirements</h1>
          <Link
            to="/institution/requirements/new"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            + Post Requirement
          </Link>
        </div>

        {/* States */}
        {loading && (
          <div className="text-center text-gray-400 py-20">Loading...</div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {!loading && !error && requirements.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">No requirements posted yet.</p>
            <Link
              to="/institution/requirements/new"
              className="mt-4 inline-block bg-blue-600 text-white text-sm px-4 py-2 rounded-lg"
            >
              Post your first requirement
            </Link>
          </div>
        )}

        {/* List */}
        <div className="space-y-4">
          {requirements.map(req => (
            <div key={req.id} className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-gray-800">{req.title}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {req.delivery_mode} · {req.duration_days} days · {req.student_count} students
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Deadline: {new Date(req.deadline).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <StatusBadge status={req.status} />
                <Link
                  to={`/institution/requirements/${req.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}