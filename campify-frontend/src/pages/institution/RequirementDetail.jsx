import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { getRequirement, updateRequirementStatus, deleteRequirement } from '../../api/requirements'

export default function InstitutionRequirementDetail() {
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

  const changeStatus = async (status) => {
    try {
      const res = await updateRequirementStatus(id, status)
      setReq(res.data)
    } catch (err) {
      alert(err.response?.data?.status?.[0] || 'Status change failed.')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this requirement?')) return
    try {
      await deleteRequirement(id)
      navigate('/institution/requirements')
    } catch {
      alert('Cannot delete this requirement.')
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-gray-400">Loading...</div></div>
  if (error)   return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-red-400">{error}</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{req.title}</h1>
            <div className="mt-2"><StatusBadge status={req.status} /></div>
          </div>
          <Link to="/institution/requirements" className="text-sm text-gray-400 hover:text-gray-600">
            ← Back
          </Link>
        </div>

        {/* Details */}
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

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          {req.status === 'draft' && (
            <button onClick={() => changeStatus('open')}
              className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-lg">
              Publish (Open)
            </button>
          )}
          {req.status === 'open' && (
            <>
              <button onClick={() => changeStatus('reviewing')}
                className="bg-yellow-500 hover:bg-yellow-600 text-white text-sm px-4 py-2 rounded-lg">
                Start Reviewing
              </button>
              <button onClick={() => changeStatus('cancelled')}
                className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-2 rounded-lg">
                Cancel
              </button>
            </>
          )}
          {req.status === 'reviewing' && (
            <button onClick={() => changeStatus('closed')}
              className="bg-gray-600 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-lg">
              Close
            </button>
          )}

          <Link to={`/institution/requirements/${id}/proposals`}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg">
            View Proposals
          </Link>

          {['draft', 'cancelled'].includes(req.status) && (
            <button onClick={handleDelete}
              className="text-sm text-red-500 hover:text-red-600 px-4 py-2">
              Delete
            </button>
          )}
        </div>

      </div>
    </div>
  )
}