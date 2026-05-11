import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../api/axiosInstance'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile]         = useState(null)
  const [savedRoutes, setSavedRoutes] = useState([])
  const [tab, setTab]                 = useState('profile')
  const [loading, setLoading]         = useState(true)
  const [pwForm, setPwForm]           = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [nameForm, setNameForm]       = useState({ name: '' })
  const [saving, setSaving]           = useState(false)

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/user/profile'),
      axiosInstance.get('/user/saved-routes'),
    ]).then(([profileRes, savedRes]) => {
      setProfile(profileRes.data.data)
      setNameForm({ name: profileRes.data.data.name })
      setSavedRoutes(savedRes.data.data)
    }).catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleUpdateName = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await axiosInstance.put('/user/profile', nameForm)
      setProfile(res.data.data)
      toast.success('Name updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update name')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    setSaving(true)
    try {
      await axiosInstance.put('/user/change-password', pwForm)
      toast.success('Password changed! Please login again.')
      logout()
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSaved = async (id) => {
    try {
      await axiosInstance.delete(`/user/saved-routes/${id}`)
      setSavedRoutes(prev => prev.filter(r => r.id !== id))
      toast.success('Saved route removed')
    } catch {
      toast.error('Could not remove route')
    }
  }

  if (loading) return <LoadingSpinner text="Loading your profile..." />

  return (
    <div className="page-wrapper max-w-3xl">
      <h1 className="section-title">My Profile</h1>

      {/* Profile header card */}
      <div className="card mb-6 bg-gradient-to-r from-secondary to-blue-800 text-white flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold flex-shrink-0">
          {profile?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-xl font-bold">{profile?.name}</p>
          <p className="text-orange-200 text-sm">{profile?.email}</p>
          {(profile?.phone || profile?.gender) && (
            <p className="text-orange-100/90 text-sm mt-0.5">
              {profile?.phone && <span>{profile.phone}</span>}
              {profile?.phone && profile?.gender && <span className="mx-2">·</span>}
              {profile?.gender && (
                <span>
                  {profile.gender === 'MALE' && 'Male'}
                  {profile.gender === 'FEMALE' && 'Female'}
                  {profile.gender === 'OTHER' && 'Other'}
                </span>
              )}
            </p>
          )}
          <div className="flex gap-3 mt-1 text-xs text-gray-300">
            <span className="bg-white/10 px-2 py-0.5 rounded-full">{profile?.role}</span>
            <span>⭐ {profile?.totalSavedRoutes} saved routes</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { key: 'profile',  label: '✏️ Edit Profile' },
          { key: 'saved',    label: `⭐ Saved Routes (${savedRoutes.length})` },
          { key: 'password', label: '🔐 Change Password' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
              tab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Edit Profile */}
      {tab === 'profile' && (
        <div className="card w-full">
          <h3 className="font-bold text-secondary mb-4">Update Your Name</h3>
          <form onSubmit={handleUpdateName} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={nameForm.name}
                onChange={e => setNameForm({ name: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={profile?.email}
                className="input-field bg-gray-50 cursor-not-allowed"
                disabled
              />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-fit">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Saved Routes */}
      {tab === 'saved' && (
        <div>
          {savedRoutes.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">⭐</p>
              <p className="font-medium">No saved routes yet</p>
              <p className="text-sm mt-1">Search a route and tap "Save Route" to add it here</p>
              <button onClick={() => navigate('/find-route')} className="btn-primary mt-4">
                Find a Route
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {savedRoutes.map(route => (
                <div key={route.id} className="card flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-semibold text-secondary text-sm">
                      {route.label || `${route.sourceStopName} → ${route.destStopName}`}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      📍 {route.sourceStopName} → 🏁 {route.destStopName}
                    </p>
                    <p className="text-xs text-gray-300 mt-0.5">
                      Saved on {new Date(route.savedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/find-route?from=${route.sourceStopId}&to=${route.destStopId}`)}
                      className="btn-outline text-xs py-1.5 px-3"
                    >
                      Navigate
                    </button>
                    <button
                      onClick={() => handleDeleteSaved(route.id)}
                      className="btn-danger text-xs py-1.5 px-3"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Change Password */}
      {tab === 'password' && (
        <div className="card w-full">
          <h3 className="font-bold text-secondary mb-4">Change Password</h3>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            {[
              { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { name: 'newPassword',     label: 'New Password',     placeholder: 'Min 6 characters' },
              { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Re-enter new password' },
            ].map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                <input
                  type="password"
                  value={pwForm[field.name]}
                  onChange={e => setPwForm({ ...pwForm, [field.name]: e.target.value })}
                  placeholder={field.placeholder}
                  className="input-field"
                  required
                />
              </div>
            ))}
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
              ⚠️ You will be logged out after changing your password.
            </p>
            <button type="submit" disabled={saving} className="btn-primary w-fit">
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
