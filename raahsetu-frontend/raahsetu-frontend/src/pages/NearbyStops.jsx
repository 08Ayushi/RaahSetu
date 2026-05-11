import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import axiosInstance from '../api/axiosInstance'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'

const userIcon = L.divIcon({
  className: '',
  html: '<div style="background:#1E3A5F;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.5)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
})

const stopIcon = L.divIcon({
  className: '',
  html: '<div style="background:#F97316;width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3)"></div>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
})

function getLocationErrorMessage(error) {
  switch (error?.code) {
    case 1:
      return 'Location access is blocked. Please enable location permissions in your browser settings to find stops near you.'
    case 2:
      return 'Your location could not be determined. Please ensure your device location services are turned on.'
    case 3:
      return 'Location request timed out. Please check your connection and try again.'
    default:
      return 'Could not get your live location. Please try again.'
  }
}

export default function NearbyStops() {
  const [location, setLocation] = useState(null)
  const [stops, setStops] = useState([])
  const [radius, setRadius] = useState(1.5)
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState(null)

  const fetchNearby = async (lat, lng, searchRadius) => {
    setLoading(true)
    try {
      const res = await axiosInstance.get(`/stops/nearby?lat=${lat}&lng=${lng}&radius=${searchRadius}`)
      setStops(res.data.data)
      if (res.data.data.length === 0) {
        toast('No stops found nearby. Try increasing the radius.', { icon: '🔍' })
      }
    } catch {
      toast.error('Could not fetch nearby stops')
    } finally {
      setLoading(false)
    }
  }

  const getLocation = () => {
    setLocationError(null)
    if (!navigator.geolocation) {
      const msg = 'Geolocation is not supported in this browser.'
      setLocationError(msg)
      toast.error(msg)
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setLocating(false)
        setLocationError(null)
        setLocation({ latitude, longitude })
        fetchNearby(latitude, longitude, radius)
      },
      (error) => {
        setLocating(false)
        setLocation(null)
        setStops([])
        const msg = getLocationErrorMessage(error)
        setLocationError(msg)
        toast.error(msg, { duration: 5000 })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    )
  }

  const handleRadiusChange = (newRadius) => {
    setRadius(newRadius)
    if (location) {
      fetchNearby(location.latitude, location.longitude, newRadius)
    }
  }

  const mapCenter = location
    ? [location.latitude, location.longitude]
    : [23.0225, 72.5714]

  return (
    <div className="page-wrapper">
      <h1 className="section-title">📍 Nearby Stops</h1>

      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <button
            onClick={getLocation}
            disabled={locating || loading}
            className="btn-primary flex items-center gap-2"
          >
            {locating ? '📡 Getting location...' : '📍 Use My Location'}
          </button>

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-600">Search radius:</label>
            {[0.5, 1, 1.5, 2, 3].map(r => (
              <button
                key={r}
                onClick={() => handleRadiusChange(r)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  radius === r
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>

        {!location && !locationError && (
          <p className="text-gray-400 text-sm mt-3">
            Click "Use My Location" to find stops near you. We need location access to show nearby routes.
          </p>
        )}

        {locationError && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <span className="text-2xl">🛑</span>
            <div>
              <p className="text-red-800 font-semibold text-sm">Location Access Required</p>
              <p className="text-red-600 text-xs mt-1">{locationError}</p>
            </div>
          </div>
        )}

        {location && (
          <p className="text-sm mt-3 text-green-600">
            Using your live location.
          </p>
        )}
      </div>

      {loading && <LoadingSpinner text="Finding nearby stops..." />}

      {location && !loading && (
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-500 text-sm mb-3">
              {stops.length} stop{stops.length !== 1 ? 's' : ''} found within {radius} km
            </p>
            <div className="flex flex-col gap-3 max-h-[460px] overflow-y-auto pr-1">
              {stops.map((stop, i) => (
                <div key={stop.id} className="card flex items-start gap-3 py-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-secondary text-sm">{stop.stopName}</p>
                    {stop.landmark && (
                      <p className="text-xs text-gray-400">📌 {stop.landmark}</p>
                    )}
                    {stop.distanceKm && (
                      <p className="text-xs text-primary font-medium mt-0.5">
                        🚶 {stop.distanceKm.toFixed(2)} km away
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {stops.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <p className="text-3xl mb-2">🔍</p>
                  <p className="text-sm">No stops within {radius} km</p>
                  <p className="text-xs mt-1">Try increasing the search radius</p>
                </div>
              )}
            </div>
          </div>

          <div className="card p-0 overflow-hidden">
            <MapContainer center={mapCenter} zoom={14} style={{ height: '460px', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[location.latitude, location.longitude]} icon={userIcon}>
                <Popup>
                  <b>📍 You are here</b>
                </Popup>
              </Marker>
              <Circle
                center={[location.latitude, location.longitude]}
                radius={radius * 1000}
                pathOptions={{ color: '#F97316', fillColor: '#F97316', fillOpacity: 0.05, weight: 1.5 }}
              />
              {stops.map(stop => (
                <Marker
                  key={stop.id}
                  position={[stop.latitude, stop.longitude]}
                  icon={stopIcon}
                >
                  <Popup>
                    <div className="text-sm">
                      <p className="font-bold">{stop.stopName}</p>
                      {stop.landmark && <p className="text-gray-500 text-xs">{stop.landmark}</p>}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  )
}
