import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">

      {/* Navbar */}
      <nav className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
        <span className="text-xl font-bold text-blue-600">Campify</span>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm text-gray-600 hover:text-blue-600">Sign in</Link>
          <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-5xl font-bold text-gray-900 leading-tight">
          Find the right trainer.<br />
          <span className="text-blue-600">Fast.</span>
        </h1>
        <p className="text-gray-500 text-lg mt-6 max-w-2xl mx-auto">
          Campify connects institutions with verified bootcamp providers.
          Post your training need, receive proposals, and get training done.
        </p>
        <div className="flex items-center justify-center gap-4 mt-10">
          <Link to="/register"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-xl text-sm">
            Post a Requirement
          </Link>
          <Link to="/register"
            className="border border-gray-300 hover:border-blue-400 text-gray-700 font-medium px-8 py-3 rounded-xl text-sm">
            Apply as Trainer
          </Link>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Post a requirement', desc: 'Describe your training need — topic, budget, duration, and number of participants.' },
              { step: '02', title: 'Receive proposals', desc: 'Verified trainers apply with their curriculum, pricing, and experience.' },
              { step: '03', title: 'Train and rate', desc: 'Select the best fit, run the training, and leave a review.' },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="text-4xl font-bold text-blue-100 mb-3">{item.step}</div>
                <h3 className="font-semibold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Ready to get started?</h2>
        <p className="text-gray-500 text-sm mb-8">Join institutions and trainers already using Campify.</p>
        <Link to="/register"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-xl text-sm">
          Create your account
        </Link>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        © 2026 Campify. Built in Nepal.
      </div>
    </div>
  )
}