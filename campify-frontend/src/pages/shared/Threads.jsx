import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { getThreads } from '../../api/messaging'
import { useAuth } from '../../context/AuthContext'

export default function Threads() {
  const { role } = useAuth()
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    getThreads()
      .then(res => setThreads(res.data))
      .catch(() => setError('Failed to load messages.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="text-center py-20 text-gray-400">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Messages</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {threads.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">No conversations yet.</p>
            <p className="text-gray-400 text-xs mt-1">
              Conversations appear after a proposal is accepted.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {threads.map(t => (
            <Link
              key={t.id}
              to={`/${role}/threads/${t.id}`}
              className="block bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-gray-800">{t.proposal_title}</h2>
                  <p className="text-sm text-gray-400 mt-1">
                    {t.messages?.length > 0
                      ? t.messages[t.messages.length - 1].body.slice(0, 60) + '...'
                      : 'No messages yet'}
                  </p>
                </div>
                <span className="text-xs text-gray-300">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}