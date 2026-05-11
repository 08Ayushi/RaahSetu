import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const features = [
    { icon: '🗺️', title: 'Smart Route Finder', desc: 'Enter any two stops and get step-by-step directions with bus numbers.' },
    { icon: '📍', title: 'Nearby Stops', desc: 'Find the closest BRTS stops to your current location instantly.' },
    { icon: '⭐', title: 'Save Routes', desc: 'Save your frequent routes for quick access every day.' },
    { icon: '🧠', title: 'Interactive Maps', desc: 'See your complete journey route on an interactive map.' },
  ]



  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-secondary to-blue-900 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-10 leading-tight">
            Navigate Ahmedabad's<br />
            <span className="text-primary">Public Transport</span> with Ease
          </h1>
          <p className="text-lg text-gray-300 mb-12 max-w-xl mx-auto">
            Raahsetu helps you find the best BRTS routes with beginner-friendly,
            step-by-step journey instructions.
          </p>

          {/* Quick search box */}
          <div className="bg-white rounded-2xl p-4 max-w-lg mx-auto shadow-xl">
            <p className="text-secondary text-sm font-semibold mb-3 text-left">🔍 Where do you want to go?</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. ISCON to Naroda..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="input-field text-gray-800"
              />
              <button
                onClick={() => navigate('/find-route')}
                className="btn-primary whitespace-nowrap"
              >
                Find Route
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button onClick={() => navigate('/journey-planner')} className="bg-primary text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-orange-600 transition-colors">
              🧭 Plan Journey
            </button>
            <button onClick={() => navigate('/nearby')} className="bg-white/10 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-white/20 transition-colors">
              📍 Nearby Stops
            </button>
            {isAdmin() && (
              <button onClick={() => navigate('/routes')} className="bg-white/10 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-white/20 transition-colors">
                🚌 Browse Routes
              </button>
            )}
          </div>
        </div>
      </section>



      {/* Features */}
      <section className="page-wrapper">
        <h2 className="text-3xl font-bold text-secondary text-center mb-2">
          Everything you need to travel smart
        </h2>
        <p className="text-gray-500 text-center mb-10">
          Designed for first-time public transport users in Ahmedabad
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(f => (
            <div key={f.title} className="card hover:shadow-lg transition-shadow text-center">
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-secondary mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="page-wrapper text-center">
        <div className="bg-gradient-to-r from-secondary to-blue-800 text-white rounded-2xl p-10">
          <h2 className="text-3xl font-bold mb-3">Ready to explore Ahmedabad?</h2>
          <p className="text-gray-300 mb-6">Find your first route in under 30 seconds.</p>
          <button onClick={() => navigate('/find-route')} className="btn-primary text-base px-8 py-3">
            🚌 Find My Route Now
          </button>
        </div>
      </section>
    </div>
  )
}
