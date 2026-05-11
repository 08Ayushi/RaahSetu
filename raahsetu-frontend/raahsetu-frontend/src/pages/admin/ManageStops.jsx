import { useState, useEffect } from 'react'
import axiosInstance from '../../api/axiosInstance'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/LoadingSpinner'

const empty = { stopName: '', latitude: '', longitude: '', landmark: '' }

export default function ManageStops() {
  const [stops, setStops]       = useState([])
  const [form, setForm]         = useState(empty)
  const [editId, setEditId]     = useState(null)
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [search, setSearch]     = useState('')
  const [showForm, setShowForm] = useState(false)

  const fetchStops = () => {
    setLoading(true)
    axiosInstance.get('/stops')
      .then(r => setStops(r.data.data))
      .catch(() => toast.error('Failed to load stops'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStops() }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        stopName:  form.stopName,
        latitude:  parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        landmark:  form.landmark,
      }
      if (editId) {
        await axiosInstance.put(`/admin/stops/${editId}`, payload)
        toast.success('Stop updated successfully!')
      } else {
        await axiosInstance.post('/admin/stops', payload)
        toast.success('Stop added successfully!')
      }
      setForm(empty); setEditId(null); setShowForm(false)
      fetchStops()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (stop) => {
    setForm({ stopName: stop.stopName, latitude: stop.latitude, longitude: stop.longitude, landmark: stop.landmark || '' })
    setEditId(stop.id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this stop? This may affect routes using it.')) return
    try {
      await axiosInstance.delete(`/admin/stops/${id}`)
      toast.success('Stop deleted')
      fetchStops()
    } catch {
      toast.error('Could not delete stop — it may be used by existing routes')
    }
  }

  const handleCancel = () => { setForm(empty); setEditId(null); setShowForm(false) }

  const filtered = stops.filter(s =>
    s.stopName.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-wrapper">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title mb-0">🚏 Manage Stops</h1>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(empty) }}
          className="btn-primary">
          {showForm ? '✕ Cancel' : '+ Add Stop'}
        </button>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="card mb-6 border-primary">
          <h3 className="font-bold text-secondary mb-4">
            {editId ? '✏️ Edit Stop' : '➕ Add New Stop'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Stop Name *</label>
              <input name="stopName" value={form.stopName} onChange={handleChange}
                placeholder="e.g. Paldi BRTS" className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Latitude *</label>
              <input name="latitude" value={form.latitude} onChange={handleChange}
                placeholder="e.g. 23.028500" type="number" step="any" className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Longitude *</label>
              <input name="longitude" value={form.longitude} onChange={handleChange}
                placeholder="e.g. 72.571400" type="number" step="any" className="input-field" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (optional)</label>
              <input name="landmark" value={form.landmark} onChange={handleChange}
                placeholder="e.g. Near Paldi Crossroads" className="input-field" />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : editId ? 'Update Stop' : 'Add Stop'}
              </button>
              <button type="button" onClick={handleCancel} className="btn-outline">Cancel</button>
            </div>
          </form>
          <p className="text-xs text-gray-400 mt-3">
            💡 Tip: Get lat/lng by right-clicking any location on Google Maps → "Copy coordinates"
          </p>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <input type="text" placeholder="Search stops..." value={search}
          onChange={e => setSearch(e.target.value)} className="input-field max-w-sm" />
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <p className="text-gray-500 text-sm mb-3">{filtered.length} stops</p>
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['ID', 'Stop Name', 'Landmark', 'Latitude', 'Longitude', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((stop, i) => (
                  <tr key={stop.id} className={`border-b border-gray-50 ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{stop.id}</td>
                    <td className="px-4 py-3 font-medium text-secondary">{stop.stopName}</td>
                    <td className="px-4 py-3 text-gray-400">{stop.landmark || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{stop.latitude}</td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{stop.longitude}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(stop)} className="text-xs text-blue-600 hover:underline font-medium">Edit</button>
                        <button onClick={() => handleDelete(stop.id)} className="text-xs text-red-500 hover:underline font-medium">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-10 text-gray-400 text-sm">No stops found</div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
