import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import axiosInstance from '../api/axiosInstance'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'

const makeIcon = (color, size = 12) => L.divIcon({
  className: '',
  html: `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.35)"></div>`,
  iconSize: [size, size],
  iconAnchor: [size / 2, size / 2],
})

const srcIcon = makeIcon('#16A34A', 14)
const destIcon = makeIcon('#DC2626', 14)
const stopIcon = makeIcon('#F97316', 10)
const exchIcon = makeIcon('#7C3AED', 12)

const PREFERENCE_OPTIONS = [
  { id: 'LESS_WALKING', icon: 'Walk', label: 'Less Walking', desc: 'Minimize walk to stop' },
  { id: 'FEWER_INTERCHANGES', icon: 'Swap', label: 'Fewer Interchanges', desc: 'Avoid changing buses' },
  { id: 'FASTEST', icon: 'Time', label: 'Fastest Route', desc: 'Get there quickest' },
  { id: 'CHEAPEST', icon: 'Cost', label: 'Cheapest', desc: 'Prefer simpler lower-cost trips' },
]

export default function JourneyPlanner() {
  const [stops, setStops] = useState([])
  const [sourceId, setSourceId] = useState('')
  const [destId, setDestId] = useState('')
  const [preferences, setPreferences] = useState([])
  const [userLocation, setUserLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [recommendations, setRecommendations] = useState([])
  const [selected, setSelected] = useState(null)
  const [step, setStep] = useState(1)

  useEffect(() => {
    axiosInstance.get('/stops').then(r => setStops(r.data.data)).catch(() => {})
  }, [])

  const togglePreference = (id) => {
    setPreferences(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id])
  }

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported in this browser')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
        toast.success('Location captured! Nearby stops will be prioritised.')
      },
      () => {
        toast.error('Could not get your location. Please allow location access in your browser.')
        setLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    )
  }

  const handlePlan = async () => {
    if (!sourceId || !destId) {
      toast.error('Please select source and destination stops')
      return
    }
    if (sourceId === destId) {
      toast.error('Source and destination cannot be the same')
      return
    }

    setLoading(true)
    setRecommendations([])
    try {
      const res = await axiosInstance.post('/journey/plan', {
        sourceStopId: Number(sourceId),
        destinationStopId: Number(destId),
        userLatitude: userLocation?.lat,
        userLongitude: userLocation?.lng,
        preferences,
      })
      setRecommendations(res.data.data)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'No routes found between these stops')
    } finally {
      setLoading(false)
    }
  }

  const openDetail = (rec) => {
    setSelected(rec)
    setStep(3)
  }

  const backToResults = () => {
    setSelected(null)
    setStep(2)
  }

  const backToForm = () => {
    setStep(1)
    setRecommendations([])
    setSelected(null)
  }

  const ScoreRing = ({ percent, color }) => {
    const size = 72
    const stroke = 6
    const r = (size - stroke) / 2
    const circ = 2 * Math.PI * r
    const dash = (percent / 100) * circ
    const ringColor = color === 'green' ? '#16A34A' : color === 'orange' ? '#F97316' : '#94A3B8'

    return (
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={ringColor}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
        />
        <text
          x={size / 2}
          y={size / 2 + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ transform: `rotate(90deg) translate(0, -${size}px)`, fontSize: 16, fontWeight: 700, fill: ringColor }}
        >
          {percent}%
        </text>
      </svg>
    )
  }

  const ScoreBar = ({ factor }) => {
    const color = factor.score >= 80 ? 'bg-green-500' : factor.score >= 50 ? 'bg-orange-400' : 'bg-red-400'
    return (
      <div className="mb-3">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="flex items-center gap-1 text-gray-700 font-medium">
            <span style={{ fontSize: 12 }}>{factor.icon}</span> {factor.label}
          </span>
          <span className="text-gray-400 text-xs">{factor.description}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${factor.score}%` }} />
        </div>
      </div>
    )
  }

  const RecommendationCard = ({ rec, onClick }) => {
    const borderColor = rec.rank === 1 ? 'border-primary' : rec.rank === 2 ? 'border-blue-300' : 'border-gray-200'
    const badge = rec.rank === 1
      ? { bg: 'bg-primary', text: 'Best Match' }
      : rec.rank === 2
        ? { bg: 'bg-secondary', text: 'Alternative' }
        : { bg: 'bg-gray-500', text: 'Budget Pick' }

    return (
      <div
        onClick={onClick}
        className={`card border-2 ${borderColor} cursor-pointer hover:shadow-xl transition-all duration-200 hover:-translate-y-1 relative overflow-hidden`}
      >
        <div className={`absolute top-0 right-0 ${badge.bg} text-white text-xs font-bold px-3 py-1 rounded-bl-lg`}>
          {badge.text}
        </div>

        <div className="flex items-start gap-4 mt-2">
          <div className="flex-shrink-0">
            <ScoreRing percent={rec.matchPercent} color={rec.matchColor} />
            <p className={`text-xs font-semibold text-center mt-1 ${
              rec.matchColor === 'green' ? 'text-green-600'
                : rec.matchColor === 'orange' ? 'text-orange-500' : 'text-gray-500'
            }`}>{rec.matchLabel}</p>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-secondary text-base">{rec.title}</h3>
            <p className="text-gray-500 text-xs mt-0.5">{rec.subtitle}</p>
            <p className="text-primary text-xs font-medium mt-1 italic">{rec.tagline}</p>

            <div className="flex flex-wrap gap-3 mt-3">
              {[
                { icon: 'Stops', val: `${rec.totalStops} stops` },
                { icon: 'Swap', val: rec.totalInterchanges === 0 ? 'Direct' : `${rec.totalInterchanges} change` },
                { icon: 'Time', val: `~${rec.estimatedTimeMinutes} min` },
              ].map(s => (
                <span key={s.icon} className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-lg">
                  <span style={{ fontSize: 12 }}>{s.icon}</span> {s.val}
                </span>
              ))}
            </div>
          </div>
        </div>

        {rec.steps?.[0] && (
          <div className="mt-4 bg-orange-50 border border-orange-100 rounded-lg px-3 py-2 text-xs text-gray-600">
            <span className="font-medium text-secondary">First step: </span>
            {rec.steps[0].instruction.split('.')[0]}.
          </div>
        )}

        <div className="mt-3 flex items-center justify-end text-primary text-xs font-semibold">
          View full details →
        </div>
      </div>
    )
  }

  const DetailView = ({ rec }) => {
    const mapCenter = rec.mapPoints?.[0]
      ? [rec.mapPoints[0].latitude, rec.mapPoints[0].longitude]
      : [23.0225, 72.5714]
    const polyline = rec.mapPoints?.map(p => [p.latitude, p.longitude]) || []

    return (
      <div>
        <button onClick={backToResults} className="text-primary text-sm font-medium mb-5 flex items-center gap-1 hover:underline">
          ← Back to recommendations
        </button>

        <div className="card bg-gradient-to-r from-secondary to-blue-800 text-white mb-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-xl font-bold">{rec.title}</h2>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  rec.matchColor === 'green' ? 'bg-green-500' : rec.matchColor === 'orange' ? 'bg-orange-500' : 'bg-gray-500'
                } text-white`}>{rec.matchLabel}</span>
              </div>
              <p className="text-orange-200 text-sm">{rec.subtitle}</p>
              <p className="text-gray-300 text-xs mt-1 italic">{rec.tagline}</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-extrabold text-primary">{rec.matchPercent}%</div>
              <div className="text-xs text-gray-300">preference match</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-4 text-sm">
            {[
              { label: 'Stops', val: rec.totalStops },
              { label: 'Interchanges', val: rec.totalInterchanges === 0 ? 'None' : rec.totalInterchanges },
              { label: 'Est. Time', val: `~${rec.estimatedTimeMinutes} min` },
              { label: 'Walk', val: `~${rec.estimatedWalkingMeters}m` },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-lg px-3 py-2">
                <div className="text-orange-200 text-xs">{s.label}</div>
                <div className="font-bold">{s.val}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-5">
            <div className="card">
              <h3 className="font-bold text-secondary mb-4">Why this score?</h3>
              {rec.scoreFactors?.map((f, i) => <ScoreBar key={i} factor={f} />)}
            </div>

            <div className="card">
              <h3 className="font-bold text-secondary mb-3">Why we recommend this</h3>
              <ul className="flex flex-col gap-2">
                {rec.whyReasons?.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">•</span> {r}
                  </li>
                ))}
              </ul>
              {rec.tradeoffs?.length > 0 && rec.tradeoffs[0] !== 'No significant tradeoffs for this route' && (
                <>
                  <h4 className="font-semibold text-gray-500 mt-4 mb-2 text-sm">Tradeoffs</h4>
                  <ul className="flex flex-col gap-2">
                    {rec.tradeoffs.map((t, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-500">
                        <span className="text-orange-400 mt-0.5 flex-shrink-0">•</span> {t}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="card">
              <h3 className="font-bold text-secondary mb-4">Step-by-Step Directions</h3>
              <div className="flex flex-col gap-3">
                {rec.steps?.map((stepItem, i) => (
                  <div key={i} className={`flex gap-3 p-3 rounded-lg ${stepItem.isInterchange ? 'bg-purple-50 border border-purple-200' : 'bg-orange-50 border border-orange-100'}`}>
                    <div className={`w-7 h-7 rounded-full text-white flex items-center justify-center text-xs font-bold flex-shrink-0 ${stepItem.isInterchange ? 'bg-purple-500' : 'bg-primary'}`}>
                      {stepItem.stepNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-sm text-secondary">{stepItem.routeNumber}</span>
                        {stepItem.isInterchange && <span className="text-xs text-purple-600">Interchange</span>}
                      </div>
                      <p className="text-sm text-gray-700">{stepItem.instruction}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{stepItem.stopsToRide} stop{stepItem.stopsToRide > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="card p-0 overflow-hidden">
              <MapContainer center={mapCenter} zoom={13} style={{ height: 420, width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {polyline.length > 1 && (
                  <Polyline positions={polyline} color="#F97316" weight={4} opacity={0.8} />
                )}
                {rec.mapPoints?.map((pt, i) => {
                  const icon = pt.isSource ? srcIcon : pt.isDestination ? destIcon : pt.isInterchange ? exchIcon : stopIcon
                  return (
                    <Marker key={i} position={[pt.latitude, pt.longitude]} icon={icon}>
                      <Popup>
                        <div className="text-sm font-bold">{pt.stopName}</div>
                        {pt.isSource && <div className="text-green-600 text-xs">Board here</div>}
                        {pt.isDestination && <div className="text-red-600 text-xs">Your destination</div>}
                        {pt.isInterchange && <div className="text-purple-600 text-xs">Change bus here</div>}
                      </Popup>
                    </Marker>
                  )
                })}
              </MapContainer>
              <div className="flex gap-4 text-xs px-4 py-3 bg-gray-50 flex-wrap">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-600 inline-block" /> Start</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> End</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-purple-600 inline-block" /> Interchange</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-primary inline-block" /> Stop</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-wrapper">
      {step === 1 && (
        <div className="max-w-2xl mx-auto">
          <h1 className="section-title text-center">Journey Planner</h1>
          <p className="text-gray-500 text-center mb-8 text-sm">
            Tell us where you're going and your preferences, and we&apos;ll find the best routes for you.
          </p>

          <div className="card mb-5">
            <h3 className="font-bold text-secondary mb-4">Where are you going?</h3>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From (Source Stop)</label>
                <select value={sourceId} onChange={e => setSourceId(e.target.value)} className="input-field">
                  <option value="">Select starting stop...</option>
                  {stops.map(s => <option key={s.id} value={s.id}>{s.stopName}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To (Destination Stop)</label>
                <select value={destId} onChange={e => setDestId(e.target.value)} className="input-field">
                  <option value="">Select destination stop...</option>
                  {stops.map(s => <option key={s.id} value={s.id}>{s.stopName}</option>)}
                </select>
              </div>

              <div>
                <button onClick={getLocation} disabled={locating} className="btn-outline text-sm flex items-center gap-2">
                  {locating ? 'Getting location...' : userLocation ? 'Location captured' : 'Use my current location'}
                </button>
                {userLocation && (
                  <p className="text-xs text-green-600 mt-1 font-medium">
                    GPS active, nearby stop scoring enabled
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="card mb-6">
            <h3 className="font-bold text-secondary mb-1">Your Preferences</h3>
            <p className="text-gray-400 text-xs mb-4">Select all that matter to you and we&apos;ll score routes accordingly</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PREFERENCE_OPTIONS.map(pref => {
                const active = preferences.includes(pref.id)
                return (
                  <button
                    key={pref.id}
                    onClick={() => togglePreference(pref.id)}
                    className={`flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all duration-150 ${
                      active ? 'border-primary bg-orange-50' : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 w-full justify-between">
                      <span style={{ fontSize: 12 }}>{pref.icon}</span>
                      {active && <span className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-white text-xs">✓</span>}
                    </div>
                    <span className={`text-sm font-semibold ${active ? 'text-primary' : 'text-secondary'}`}>{pref.label}</span>
                    <span className="text-xs text-gray-400">{pref.desc}</span>
                  </button>
                )
              })}
            </div>
            {preferences.length === 0 && (
              <p className="text-xs text-amber-500 mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                No preference selected, we&apos;ll return a balanced recommendation
              </p>
            )}
          </div>

          <button
            onClick={handlePlan}
            disabled={loading || !sourceId || !destId}
            className="btn-primary w-full text-base py-3"
          >
            {loading ? 'Finding best routes...' : 'Find Best Routes for Me'}
          </button>

          {loading && <div className="mt-6"><LoadingSpinner text="Scoring routes against your preferences..." /></div>}
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="section-title mb-1">Top Recommendations</h1>
              <p className="text-gray-500 text-sm">
                Based on: {preferences.length > 0
                  ? preferences.map(p => PREFERENCE_OPTIONS.find(o => o.id === p)?.label).join(', ')
                  : 'Balanced scoring'}
              </p>
            </div>
            <button onClick={backToForm} className="btn-outline text-sm">← Change Preferences</button>
          </div>

          <div className="flex flex-col gap-5">
            {recommendations.map(rec => (
              <RecommendationCard key={rec.rank} rec={rec} onClick={() => openDetail(rec)} />
            ))}
          </div>

          <div className="mt-6 text-center text-xs text-gray-400">
            Tap any card to see full details, step-by-step directions and map view
          </div>
        </div>
      )}

      {step === 3 && selected && (
        <DetailView rec={selected} />
      )}
    </div>
  )
}
