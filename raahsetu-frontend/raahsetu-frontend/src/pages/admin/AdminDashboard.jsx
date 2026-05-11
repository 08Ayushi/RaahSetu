import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axiosInstance from '../../api/axiosInstance'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ routes: 0, stops: 0 })

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/routes'),
      axiosInstance.get('/stops'),
    ]).then(([routesRes, stopsRes]) => {
      setStats({
        routes: routesRes.data.data.length,
        stops:  stopsRes.data.data.length,
      })
    }).catch(() => {})
  }, [])

  const cards = [
    { label: 'Total Routes', value: stats.routes, icon: '🚌', link: '/admin/routes', color: 'bg-blue-50 border-blue-200' },
    { label: 'Total Stops',  value: stats.stops,  icon: '🚏', link: '/admin/stops',  color: 'bg-orange-50 border-orange-200' },
  ]

  const quickLinks = [
    { to: '/admin/routes', label: '+ Add New Route', style: 'btn-secondary' },
    { to: '/admin/stops',  label: '+ Add New Stop',  style: 'btn-primary' },
  ]

  return (
    <div className="page-wrapper">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title mb-0">🛠️ Admin Dashboard</h1>
        <span className="badge-brts px-3 py-1">ADMIN</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mb-8">
        {cards.map(c => (
          <Link to={c.link} key={c.label}
            className={`card border ${c.color} hover:shadow-lg transition-shadow`}>
            <div className="text-3xl mb-2">{c.icon}</div>
            <p className="text-3xl font-extrabold text-secondary">{c.value}</p>
            <p className="text-gray-500 text-sm">{c.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="card">
        <h3 className="font-bold text-secondary mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          {quickLinks.map(l => (
            <Link key={l.to} to={l.to} className={l.style}>{l.label}</Link>
          ))}
        </div>
      </div>

      {/* Nav links */}
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {[
          { to: '/admin/stops',  icon: '🚏', title: 'Manage Stops',  desc: 'Add, edit or delete bus stops and their coordinates.' },
          { to: '/admin/routes', icon: '🚌', title: 'Manage Routes', desc: 'Add, edit, toggle active status or delete bus routes.' },
        ].map(item => (
          <Link to={item.to} key={item.to}
            className="card hover:shadow-lg hover:border-primary transition-all">
            <div className="text-3xl mb-2">{item.icon}</div>
            <p className="font-bold text-secondary mb-1">{item.title}</p>
            <p className="text-gray-500 text-sm">{item.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
