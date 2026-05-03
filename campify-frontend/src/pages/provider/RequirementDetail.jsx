import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { getRequirement } from '../../api/requirements'

export default function ProviderRequirementDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [req, setReq]         = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    getRequirement(id)
      .then(res => setReq(res.data))
      .catch(() => setError('Failed to load requirement.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-gray-400">Loading...</div></div>
  if (error)   return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-red-400">{error}</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{req.title}</h1>
            <p className="text-sm text-gray-500 mt-1">{req.institution_name}</p>
            <div className="mt-2"><StatusBadge status={req.status} /></div>
          </div>
          <Link to="/provider/requirements" className="text-sm text-gray-400 hover:text-gray-600">
            ← Back
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <p className="text-gray-700 text-sm leading-relaxed">{req.description}</p>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-400">Delivery:</span> <span className="text-gray-700 ml-1">{req.delivery_mode}</span></div>
            <div><span className="text-gray-400">Location:</span> <span className="text-gray-700 ml-1">{req.location || '—'}</span></div>
            <div><span className="text-gray-400">Duration:</span> <span className="text-gray-700 ml-1">{req.duration_days} days</span></div>
            <div><span className="text-gray-400">Students:</span> <span className="text-gray-700 ml-1">{req.student_count}</span></div>
            <div><span className="text-gray-400">Budget:</span> <span className="text-gray-700 ml-1">NPR {req.budget_min} – {req.budget_max}</span></div>
            <div><span className="text-gray-400">Deadline:</span> <span className="text-gray-700 ml-1">{new Date(req.deadline).toLocaleDateString()}</span></div>
          </div>

          {req.skills?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {req.skills.map(s => (
                <span key={s.id} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">{s.name}</span>
              ))}
            </div>
          )}
        </div>

        {req.is_accepting_proposals && (
          <div className="mt-6">
            <button
              onClick={() => navigate(`/provider/proposals/new/${id}`)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-6 py-2.5 rounded-lg"
            >
              Apply for this Training
            </button>
          </div>
        )}

        {!req.is_accepting_proposals && (
          <p className="mt-6 text-sm text-gray-400">This requirement is no longer accepting proposals.</p>
        )}

      </div>
    </div>
  )
}