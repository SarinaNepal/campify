import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { submitProposal } from '../../api/proposals'

export default function SubmitProposal() {
  const { requirementId } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    price: '', currency: 'NPR', duration_days: ''
  })
  const [coverLetter, setCoverLetter] = useState(null)
  const [curriculum, setCurriculum]   = useState(null)
  const [error, setError]             = useState('')
  const [loading, setLoading]         = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!coverLetter || !curriculum) {
      setError('Please upload both cover letter and curriculum.')
      return
    }

    setLoading(true)
    try {
      const data = new FormData()
      data.append('requirement', requirementId)
      data.append('cover_letter', coverLetter)
      data.append('curriculum', curriculum)
      data.append('price', form.price)
      data.append('currency', form.currency)
      data.append('duration_days', form.duration_days)

      await submitProposal(data)
      navigate('/provider/proposals')
    } catch (err) {
      const d = err.response?.data
      if (d) {
        const first = Object.values(d)[0]
        setError(Array.isArray(first) ? first[0] : String(first))
      } else {
        setError('Failed to submit proposal.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Submit Proposal</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5">

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (NPR)</label>
              <input type="number" name="price" value={form.price} onChange={handleChange} required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="25000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (days)</label>
              <input type="number" name="duration_days" value={form.duration_days} onChange={handleChange} required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="5" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cover Letter (PDF)
            </label>
            <input type="file" accept=".pdf"
              onChange={e => setCoverLetter(e.target.files[0])}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Curriculum (PDF)
            </label>
            <input type="file" accept=".pdf"
              onChange={e => setCurriculum(e.target.files[0])}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-6 py-2.5 rounded-lg disabled:opacity-50">
              {loading ? 'Submitting...' : 'Submit Proposal'}
            </button>
            <button type="button" onClick={() => navigate(-1)}
              className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2.5">
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}