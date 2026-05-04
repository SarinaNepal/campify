import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import { getProposals } from '../../api/proposals'
import { getRating, respondToRating } from '../../api/ratings'

export default function MyRatings() {
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [responses, setResponses] = useState({})

  useEffect(() => {
    getProposals()
      .then(async res => {
        const accepted = res.data.filter(p => p.status === 'accepted')
        const ratingResults = await Promise.allSettled(
          accepted.map(p =>
            getRating(p.rating).catch(() => null)
          )
        )
        const valid = ratingResults
          .filter(r => r.status === 'fulfilled' && r.value)
          .map(r => r.value.data)
        setRatings(valid)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleRespond = async (ratingId) => {
    const body = responses[ratingId]
    if (!body?.trim()) return
    try {
      await respondToRating(ratingId, body)
      setRatings(prev => prev.map(r =>
        r.id === ratingId
          ? { ...r, response: { body } }
          : r
      ))
    } catch {
      alert('Failed to submit response.')
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-gray-400">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Ratings</h1>

        {ratings.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">No ratings received yet.</p>
          </div>
        )}

        <div className="space-y-4">
          {ratings.map(r => (
            <div key={r.id} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-800">{r.proposal_title}</h2>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(n => (
                    <span key={n} className={`text-lg ${r.score >= n ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-600">{r.comment}</p>
              <p className="text-xs text-gray-400 mt-2">
                By {r.reviewer_name} · {new Date(r.created_at).toLocaleDateString()}
              </p>

              {/* Response */}
              {r.response ? (
                <div className="mt-4 bg-gray-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-gray-500 mb-1">Your response:</p>
                  <p className="text-sm text-gray-700">{r.response.body}</p>
                </div>
              ) : (
                <div className="mt-4">
                  <textarea
                    value={responses[r.id] || ''}
                    onChange={e => setResponses(prev => ({ ...prev, [r.id]: e.target.value }))}
                    rows={2}
                    placeholder="Write a response..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleRespond(r.id)}
                    className="mt-2 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-1.5 rounded-lg">
                    Submit Response
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}