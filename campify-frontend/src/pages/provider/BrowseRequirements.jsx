import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { getRequirements } from '../../api/requirements'

export default function BrowseRequirements() {
  const [requirements, setRequirements] = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [search, setSearch]             = useState('')

  useEffect(() => {
    getRequirements()
      .then(res => setRequirements(res.data))
      .catch(() => setError('Failed to load requirements.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = requirements.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Browse Requirements</h1>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search requirements..."
            className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>

        {loading && <div className="text-center text-gray-400 py-20">Loading...</div>}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">No open requirements found.</p>
          </div>
        )}

        <div className="space-y-4">
          {filtered.map(req => (
            <div key={req.id} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-gray-800">{req.title}</h2>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{req.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                    <span>{req.delivery_mode}</span>
                    <span>{req.duration_days} days</span>
                    <span>{req.student_count} students</span>
                    {req.budget_max && <span>Up to NPR {req.budget_max}</span>}
                    <span>Deadline: {new Date(req.deadline).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <StatusBadge status={req.status} />
                  <Link
                    to={`/provider/requirements/${req.id}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg"
                  >
                    View & Apply
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}