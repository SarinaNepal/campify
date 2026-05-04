import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { createRating } from '../../api/ratings'

export default function LeaveRating() {
  const { proposalId } = useParams()
  const navigate = useNavigate()

  const [score, setScore]     = useState(0)
  const [comment, setComment] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (score === 0) { setError('Please select a score.'); return }
    setError('')
    setLoading(true)
    try {
      await createRating({ proposal: proposalId, score, comment, is_public: isPublic })
      navigate('/institution/proposals')
    } catch (err) {
      const d = err.response?.data
      if (d) {
        const first = Object.values(d)[0]
        setError(Array.isArray(first) ? first[0] : String(first))
      } else {
        setError('Failed to submit rating.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Leave a Rating</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-6">

          {/* Score */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Score</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setScore(n)}
                  className={`w-10 h-10 rounded-full text-sm font-bold transition ${
                    score >= n
                      ? 'bg-yellow-400 text-white'
                      : 'bg-gray-100 text-gray-400 hover:bg-yellow-100'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Share your experience with this provider..."
            />
          </div>

          {/* Public toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_public"
              checked={isPublic}
              onChange={e => setIsPublic(e.target.checked)}
              className="w-4 h-4 text-blue-600"
            />
            <label htmlFor="is_public" className="text-sm text-gray-600">
              Make this rating public
            </label>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">
            {loading ? 'Submitting...' : 'Submit Rating'}
          </button>
        </form>
      </div>
    </div>
  )
}