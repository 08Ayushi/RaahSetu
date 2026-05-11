import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import axiosInstance from '../api/axiosInstance'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'

// Custom marker icons
const makeIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="background:${color};width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.4)"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
})
const srcIcon  = makeIcon('#16A34A')
const destIcon = makeIcon('#DC2626')
const stopIcon = makeIcon('#F97316')
const exchIcon = makeIcon('#7C3AED')

export default function RouteFinder() {
  const { isLoggedIn } = useAuth()
  const [stops, setStops]       = useState([])
  const [sourceId, setSourceId] = useState('')
  const [destId, setDestId]     = useState('')
  const [result, setResult]     = useState(null)
  const [loading, setLoading]   = useState(false)
  const [saving, setSaving]     = useState(false)

  useEffect(() => {
    axiosInstance.get('/stops').then(r => setStops(r.data.data)).catch(() => {})
  }, [])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!sourceId || !destId) { toast.error('Please select both stops'); return }
    if (sourceId === destId)  { toast.error('Source and destination cannot be same'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await axiosInstance.post('/search', {
        sourceStopId: Number(sourceId),
        destinationStopId: Number(destId)
      })
      setResult(res.data.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'No route found between these stops')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!isLoggedIn()) { toast.error('Please login to save routes'); return }
    setSaving(true)
    try {
      await axiosInstance.post('/user/saved-routes', {
        sourceStopId: Number(sourceId),
        destStopId:   Number(destId),
      })
      toast.success('Route saved to your profile! ⭐')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save route')
    } finally {
      setSaving(false)
    }
  }

  const mapCenter = result?.mapPoints?.length
    ? [result.mapPoints[0].latitude, result.mapPoints[0].longitude]
    : [23.0225, 72.5714]

  const polylinePoints = result?.mapPoints?.map(p => [p.latitude, p.longitude]) || []

  return (
    <div className="page-wrapper">
      <h1 className="section-title">🧭 Find Your Route</h1>

      {/* Search Form */}
      <div className="card mb-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">📍 From (Source Stop)</label>
            <select value={sourceId} onChange={e => setSourceId(e.target.value)} className="input-field">
              <option value="">Select source stop...</option>
              {stops.map(s => <option key={s.id} value={s.id}>{s.stopName}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">🏁 To (Destination Stop)</label>
            <select value={destId} onChange={e => setDestId(e.target.value)} className="input-field">
              <option value="">Select destination stop...</option>
              {stops.map(s => <option key={s.id} value={s.id}>{s.stopName}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary px-8">
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner text="Finding best route..." />}

      {/* Results */}
      {result && (
        <div className="grid md:grid-cols-2 gap-6">

          {/* Left — Journey details */}
          <div className="flex flex-col gap-4">

            {/* Summary card */}
            <div className="card bg-gradient-to-r from-secondary to-blue-800 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-orange-300 text-xs font-semibold mb-1">JOURNEY SUMMARY</p>
                  <p className="font-bold text-lg">{result.sourceStopName}</p>
                  <p className="text-orange-200 text-sm">↓</p>
                  <p className="font-bold text-lg">{result.destinationStopName}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-orange-300">Stops</p>
                  <p className="font-bold text-2xl">{result.totalStops}</p>
                  {result.totalInterchanges > 0 && (
                    <>
                      <p className="text-orange-300 mt-2">Interchanges</p>
                      <p className="font-bold">{result.totalInterchanges}</p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={handleSave} disabled={saving} className="bg-primary text-white text-xs px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors">
                  {saving ? 'Saving...' : '⭐ Save Route'}
                </button>
              </div>
            </div>

            {/* Step by step instructions */}
            <div className="card">
              <h3 className="font-bold text-secondary mb-4">📋 Step-by-Step Directions</h3>
              <div className="flex flex-col gap-4">
                {result.steps.map((step, i) => (
                  <div key={i} className={`flex gap-3 p-3 rounded-lg ${step.isInterchange ? 'bg-purple-50 border border-purple-200' : 'bg-orange-50 border border-orange-200'}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-white ${step.isInterchange ? 'bg-purple-500' : 'bg-primary'}`}>
                      {step.stepNumber}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-secondary text-sm">{step.routeNumber}</span>
                        {step.isInterchange && (
                          <span className="text-xs text-purple-600 font-medium">🔄 Interchange</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700">{step.instruction}</p>
                      <div className="flex gap-4 mt-1 text-xs text-gray-500">
                        <span>🚏 {step.stopsToRide} stop{step.stopsToRide > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — Leaflet map */}
          <div className="card p-0 overflow-hidden">
            <MapContainer center={mapCenter} zoom={13} style={{ height: '500px', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {polylinePoints.length > 1 && (
                <Polyline positions={polylinePoints} color="#F97316" weight={4} opacity={0.8} />
              )}
              {result.mapPoints.map((point, i) => {
                const icon = point.isSource ? srcIcon
                           : point.isDestination ? destIcon
                           : point.isInterchange ? exchIcon
                           : stopIcon
                return (
                  <Marker key={i} position={[point.latitude, point.longitude]} icon={icon}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-bold">{point.stopName}</p>
                        {point.isSource && <p className="text-green-600 text-xs">📍 Start here</p>}
                        {point.isDestination && <p className="text-red-600 text-xs">🏁 Your destination</p>}
                        {point.isInterchange && <p className="text-purple-600 text-xs">🔄 Interchange stop</p>}
                      </div>
                    </Popup>
                  </Marker>
                )
              })}
            </MapContainer>
            {/* Map legend */}
            <div className="flex gap-4 text-xs px-4 py-3 bg-gray-50 flex-wrap">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-600 inline-block"/> Start</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-600 inline-block"/> Destination</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-purple-600 inline-block"/> Interchange</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-primary inline-block"/> Stop</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
