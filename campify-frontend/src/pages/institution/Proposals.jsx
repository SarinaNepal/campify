import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { getProposals } from '../../api/proposals'
import { getRequirement } from '../../api/requirements'
import { shortlistProposal, acceptProposal, rejectProposal } from '../../api/proposals'

export default function InstitutionProposals() {
  const { id } = useParams()
  const [proposals, setProposals] = useState([])
  const [req, setReq]             = useState(null)
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([getProposals(), getRequirement(id)])
      .then(([pRes, rRes]) => {
        setProposals(pRes.data.filter(p => p.requirement === id))
        setReq(rRes.data)
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleAction = async (proposalId, action) => {
    try {
      let res
      if (action === 'shortlist') res = await shortlistProposal(proposalId)
      if (action === 'accept')    res = await acceptProposal(proposalId)
      if (action === 'reject')    res = await rejectProposal(proposalId)
      setProposals(prev => prev.map(p => p.id === proposalId ? res.data : p))
    } catch (err) {
      alert(err.response?.data?.detail || 'Action failed.')
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-gray-400">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Proposals</h1>
            {req && <p className="text-gray-500 text-sm mt-1">{req.title}</p>}
          </div>
          <Link to={`/institution/requirements/${id}`} className="text-sm text-gray-400 hover:text-gray-600">
            ← Back
          </Link>
        </div>

        {proposals.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">No proposals received yet.</p>
          </div>
        )}

        <div className="space-y-4">
          {proposals.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-gray-800">{p.provider_name}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    NPR {p.price} · {p.duration_days} days
                  </p>
                  <p className="text-sm text-gray-400 mt-1 line-clamp-2">{p.cover_letter}</p>
                  <div className="mt-2 flex gap-2">
                    {p.curriculum && (
                      <a href={p.curriculum} target="_blank" rel="noreferrer"
                        className="text-xs text-blue-600 hover:underline">
                        View Curriculum
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 ml-4">
                  <StatusBadge status={p.status} />
                  <div className="flex gap-2 mt-2">
                    {p.status === 'submitted' && (
                      <>
                        <button onClick={() => handleAction(p.id, 'shortlist')}
                          className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-lg hover:bg-yellow-200">
                          Shortlist
                        </button>
                        <button onClick={() => handleAction(p.id, 'reject')}
                          className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200">
                          Reject
                        </button>
                      </>
                    )}
                    {p.status === 'shortlisted' && (
                      <>
                        <button onClick={() => handleAction(p.id, 'accept')}
                          className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-200">
                          Accept
                        </button>
                        <button onClick={() => handleAction(p.id, 'reject')}
                          className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200">
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}