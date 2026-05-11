import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../api/axiosInstance'
import LoadingSpinner from '../components/LoadingSpinner'

export default function StopsList() {
  const [stops, setStops]     = useState([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(false)
  const [all, setAll]         = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    axiosInstance.get('/stops')
      .then(r => { setStops(r.data.data); setAll(r.data.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = async (e) => {
    const val = e.target.value
    setSearch(val)
    if (val.trim().length < 2) { setStops(all); return }
    try {
      const res = await axiosInstance.get(`/stops/search?keyword=${val}`)
      setStops(res.data.data)
    } catch { setStops([]) }
  }

  return (
    <div className="page-wrapper">
      <h1 className="section-title">🚏 All Stops</h1>

      <div className="card mb-6">
        <input
          type="text"
          placeholder="Search stops by name... (e.g. Paldi, ISCON, Naroda)"
          value={search}
          onChange={handleSearch}
          className="input-field max-w-md"
        />
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <p className="text-gray-500 text-sm mb-4">{stops.length} stop{stops.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stops.map(stop => (
              <div key={stop.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-secondary">{stop.stopName}</p>
                    {stop.landmark && (
                      <p className="text-xs text-gray-400 mt-1">📌 {stop.landmark}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      🌐 {stop.latitude?.toFixed(4)}, {stop.longitude?.toFixed(4)}
                    </p>
                  </div>
                  <span className="text-xs text-gray-300 font-mono">#{stop.id}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => navigate(`/find-route`)}
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    Use as source →
                  </button>
                </div>
              </div>
            ))}
          </div>
          {stops.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <p className="text-4xl mb-3">🔍</p>
              <p>No stops found for "{search}"</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
