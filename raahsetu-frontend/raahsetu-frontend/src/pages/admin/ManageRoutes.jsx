import { useState, useEffect } from 'react'
import axiosInstance from '../../api/axiosInstance'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function ManageRoutes() {
  const [routes, setRoutes] = useState([])
  const [stops, setStops] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState(null)

  const emptyForm = { routeNumber: '', routeName: '', stopEntries: [{ stopId: '', sequence: 1 }] }
  const [form, setForm] = useState(emptyForm)

  const fetchData = () => {
    setLoading(true)
    Promise.all([
      axiosInstance.get('/routes'),
      axiosInstance.get('/stops'),
    ]).then(([r, s]) => {
      setRoutes(r.data.data)
      setStops(s.data.data)
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const addStopEntry = () => {
    setForm(prev => ({
      ...prev,
      stopEntries: [...prev.stopEntries, { stopId: '', sequence: prev.stopEntries.length + 1 }],
    }))
  }

  const removeStopEntry = (i) => {
    setForm(prev => ({
      ...prev,
      stopEntries: prev.stopEntries.filter((_, idx) => idx !== i)
        .map((entry, idx) => ({ ...entry, sequence: idx + 1 })),
    }))
  }

  const updateStopEntry = (i, stopId) => {
    setForm(prev => {
      const updated = [...prev.stopEntries]
      updated[i] = { ...updated[i], stopId }
      return { ...prev, stopEntries: updated }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.stopEntries.length < 2) {
      toast.error('A route needs at least 2 stops')
      return
    }
    if (form.stopEntries.some(entry => !entry.stopId)) {
      toast.error('Please select all stops')
      return
    }

    setSaving(true)
    try {
      const payload = {
        routeNumber: form.routeNumber,
        routeName: form.routeName,
        stops: form.stopEntries.map((entry, index) => ({
          stopId: Number(entry.stopId),
          sequence: index + 1,
        })),
      }

      if (editId) {
        await axiosInstance.put(`/admin/routes/${editId}`, payload)
        toast.success('Route updated successfully!')
      } else {
        await axiosInstance.post('/admin/routes', payload)
        toast.success('Route added successfully!')
      }
      
      setForm(emptyForm)
      setEditId(null)
      setShowForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save route')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (id) => {
    try {
      const res = await axiosInstance.get(`/routes/${id}`)
      const data = res.data.data
      
      setForm({
        routeNumber: data.routeNumber,
        routeName: data.routeName,
        stopEntries: data.stops.map(s => ({
          stopId: s.stopId,
          sequence: s.sequence
        }))
      })
      setEditId(id)
      setShowForm(true)
      window.scrollTo(0, 0)
    } catch (err) {
      toast.error('Failed to load route details')
    }
  }

  const handleToggle = async (id) => {
    try {
      await axiosInstance.patch(`/admin/routes/${id}/toggle`)
      toast.success('Route status updated')
      fetchData()
    } catch {
      toast.error('Failed to toggle route')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this route?')) return
    try {
      await axiosInstance.delete(`/admin/routes/${id}`)
      toast.success('Route deleted')
      fetchData()
    } catch {
      toast.error('Failed to delete route')
    }
  }

  const filtered = routes.filter(route =>
    route.routeName.toLowerCase().includes(search.toLowerCase()) ||
    route.routeNumber.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-wrapper">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title mb-0">Manage Routes</h1>
        <button onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditId(null); }} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Route'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 border-primary">
          <h3 className="font-bold text-secondary mb-4">{editId ? 'Edit Route' : 'Add New Route'}</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Route Number *</label>
                <input
                  value={form.routeNumber}
                  onChange={e => setForm({ ...form, routeNumber: e.target.value })}
                  placeholder="e.g. 1U"
                  className="input-field"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Route Name *</label>
                <input
                  value={form.routeName}
                  onChange={e => setForm({ ...form, routeName: e.target.value })}
                  placeholder="e.g. ISCON to Naroda"
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stops in Order * <span className="text-gray-400 font-normal">(add stops in sequence)</span>
              </label>
              <div className="flex flex-col gap-2">
                {form.stopEntries.map((entry, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <select
                      value={entry.stopId}
                      onChange={e => updateStopEntry(i, e.target.value)}
                      className="input-field flex-1"
                      required
                    >
                      <option value="">Select stop #{i + 1}...</option>
                      {stops.map(stop => (
                        <option key={stop.id} value={stop.id}>{stop.stopName}</option>
                      ))}
                    </select>
                    {form.stopEntries.length > 2 && (
                      <button type="button" onClick={() => removeStopEntry(i)} className="text-red-400 hover:text-red-600 text-lg font-bold w-7">
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={addStopEntry} className="mt-2 text-sm text-primary font-medium hover:underline flex items-center gap-1">
                + Add another stop
              </button>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : (editId ? 'Update Route' : 'Add Route')}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setForm(emptyForm); setEditId(null); }} className="btn-outline">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search routes..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <p className="text-gray-500 text-sm mb-3">{filtered.length} routes</p>
          <div className="card p-0 overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['No.', 'Route Name', 'Stops', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((route, i) => (
                  <tr key={route.id} className={`border-b border-gray-50 ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-3 font-extrabold text-secondary">{route.routeNumber}</td>
                    <td className="px-4 py-3 text-gray-700">
                      <p className="font-medium">{route.routeName}</p>
                      <p className="text-xs text-gray-400">{route.startStopName} → {route.endStopName}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{route.totalStops}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${route.isActive ? 'text-green-600' : 'text-red-500'}`}>
                        {route.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <button onClick={() => handleEdit(route.id)} className="text-xs text-orange-500 hover:underline font-medium">
                          Edit
                        </button>
                        <button onClick={() => handleToggle(route.id)} className="text-xs text-blue-600 hover:underline font-medium">
                          {route.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button onClick={() => handleDelete(route.id)} className="text-xs text-red-500 hover:underline font-medium">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-10 text-gray-400 text-sm">No routes found</div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
