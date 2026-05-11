import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import axiosInstance from '../api/axiosInstance'
import LoadingSpinner from '../components/LoadingSpinner'

const stopDot = L.divIcon({
  className: '',
  html: '<div style="background:#F97316;width:10px;height:10px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>',
  iconSize: [10, 10],
  iconAnchor: [5, 5],
})

export default function RouteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [route, setRoute] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axiosInstance.get(`/routes/${id}`)
      .then(r => setRoute(r.data.data))
      .catch(() => navigate('/routes'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  if (loading) return <LoadingSpinner text="Loading route details..." />
  if (!route) return null

  const validStops = route.stops?.filter(s => s.latitude && s.longitude) || []
  const mapCenter = validStops.length ? [validStops[0].latitude, validStops[0].longitude] : [23.0225, 72.5714]
  const polyline = validStops.map(s => [s.latitude, s.longitude])

  return (
    <div className="page-wrapper">
      <button onClick={() => navigate(-1)} className="text-primary text-sm font-medium mb-4 flex items-center gap-1 hover:underline">
        ← Back to Routes
      </button>

      <div className="card mb-6 bg-gradient-to-r from-secondary to-blue-800 text-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl font-extrabold text-primary">{route.routeNumber}</span>
            </div>
            <p className="text-lg font-semibold">{route.routeName}</p>
            <p className="text-orange-200 text-sm mt-1">
              {route.stops?.[0]?.stopName} → {route.stops?.[route.stops.length - 1]?.stopName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-orange-300 text-xs">Total Stops</p>
            <p className="text-3xl font-bold">{route.totalStops}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-bold text-secondary mb-4">All Stops in Order</h3>
          <div className="flex flex-col gap-1 max-h-96 overflow-y-auto pr-1">
            {route.stops?.map((stop, i) => (
              <div key={stop.stopId} className="flex items-center gap-3 py-2 border-b border-gray-50">
                <div className="flex flex-col items-center w-6 flex-shrink-0">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${i === 0 ? 'bg-green-500' : i === route.stops.length - 1 ? 'bg-red-500' : 'bg-primary'}`} />
                  {i < route.stops.length - 1 && <div className="w-0.5 h-4 bg-gray-200 mt-1" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">{stop.stopName}</p>
                  {stop.landmark && <p className="text-xs text-gray-400">{stop.landmark}</p>}
                </div>
                <span className="text-xs text-gray-400">#{stop.sequence}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-0 overflow-hidden">
          <MapContainer center={mapCenter} zoom={13} style={{ height: '420px', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {polyline.length > 1 && (
              <Polyline positions={polyline} color="#DC2626" weight={4} opacity={0.8} />
            )}
            {validStops.map((stop, i) => (
              <Marker key={i} position={[stop.latitude, stop.longitude]} icon={stopDot}>
                <Popup>
                  <div className="text-sm">
                    <p className="font-bold">#{stop.sequence} {stop.stopName}</p>
                    {stop.landmark && <p className="text-gray-500 text-xs">{stop.landmark}</p>}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  )
}
