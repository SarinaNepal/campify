import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { getProposals, withdrawProposal } from '../../api/proposals'

export default function MyProposals() {
  const [proposals, setProposals] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  useEffect(() => {
    getProposals()
      .then(res => setProposals(res.data))
      .catch(() => setError('Failed to load proposals.'))
      .finally(() => setLoading(false))
  }, [])

  const handleWithdraw = async (id) => {
    if (!confirm('Withdraw this proposal?')) return
    try {
      const res = await withdrawProposal(id)
      setProposals(prev => prev.map(p => p.id === id ? res.data : p))
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to withdraw.')
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-gray-400">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Proposals</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {proposals.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">You have not submitted any proposals yet.</p>
            <Link to="/provider/requirements"
              className="mt-4 inline-block bg-blue-600 text-white text-sm px-4 py-2 rounded-lg">
              Browse Requirements
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {proposals.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-gray-800">{p.requirement_title}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    NPR {p.price} · {p.duration_days} days
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Submitted: {new Date(p.submitted_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={p.status} />
                  {['submitted', 'shortlisted'].includes(p.status) && (
                    <button
                      onClick={() => handleWithdraw(p.id)}
                      className="text-xs text-red-500 hover:text-red-600 mt-1">
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}