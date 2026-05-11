import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axiosInstance from '../api/axiosInstance'
import LoadingSpinner from '../components/LoadingSpinner'

export default function RoutesList() {
  const [routes, setRoutes] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    axiosInstance.get('/routes')
      .then(r => setRoutes(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = routes.filter(r =>
    r.routeName.toLowerCase().includes(search.toLowerCase()) ||
    r.routeNumber.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-wrapper">
      <h1 className="section-title">All Routes</h1>

      <div className="card mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <input
          type="text"
          placeholder="Search by route name or number..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <p className="text-gray-500 text-sm mb-4">{filtered.length} route{filtered.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(route => (
              <Link
                to={`/routes/${route.id}`}
                key={route.id}
                className="card hover:shadow-lg hover:border-primary transition-all cursor-pointer block"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-2xl font-extrabold text-secondary">{route.routeNumber}</span>
                </div>
                <p className="font-semibold text-gray-700 mb-2">{route.routeName}</p>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <span>{route.startStopName}</span>
                  <span className="text-primary">→</span>
                  <span>{route.endStopName}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between text-xs text-gray-400">
                  <span>{route.totalStops} stops</span>
                  <span className={`font-medium ${route.isActive ? 'text-green-600' : 'text-red-500'}`}>
                    {route.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <p>No routes found matching your search</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
