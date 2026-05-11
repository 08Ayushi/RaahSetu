import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLink = 'text-sm font-medium text-gray-600 hover:text-primary transition-colors'
  const activeLink = 'text-primary font-semibold'

  return (
    <nav className="bg-white shadow-sm border-b border-orange-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src="/raahsetu-logo.png" alt="Raahsetu" className="h-10 w-auto" />
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/" end className={({ isActive }) => isActive ? activeLink : navLink}>
            Home
          </NavLink>
          {isAdmin() ? (
            <>
              <NavLink to="/find-route" className={({ isActive }) => isActive ? activeLink : navLink}>
                Find Route
              </NavLink>
              <NavLink to="/routes" className={({ isActive }) => isActive ? activeLink : navLink}>
                Routes
              </NavLink>
              <NavLink to="/stops" className={({ isActive }) => isActive ? activeLink : navLink}>
                Stops
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/journey-planner" className={({ isActive }) => isActive ? activeLink : navLink}>
                Journey Planner
              </NavLink>
              <NavLink to="/find-route" className={({ isActive }) => isActive ? activeLink : navLink}>
                Find Route
              </NavLink>
            </>
          )}
          <NavLink to="/nearby" className={({ isActive }) => isActive ? activeLink : navLink}>
            Nearby
          </NavLink>
          {isAdmin() && (
            <NavLink to="/admin" className={({ isActive }) => isActive ? activeLink : navLink}>
              Admin
            </NavLink>
          )}
        </div>

        {/* Auth buttons */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn() ? (
            <div className="flex items-center gap-3">
              <NavLink to="/profile" className="flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary">
                <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
                {user?.name}
              </NavLink>
              <button onClick={handleLogout} className="btn-outline text-sm py-1.5 px-4">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="btn-outline text-sm py-1.5 px-4">Login</Link>
              <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Register</Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-gray-600 text-2xl"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-orange-100 px-4 py-4 flex flex-col gap-4">
          {[
            { to: '/', label: 'Home' },
            ...(isAdmin()
              ? [
                  { to: '/find-route', label: 'Find Route' },
                  { to: '/routes', label: 'Routes' },
                  { to: '/stops', label: 'Stops' },
                  { to: '/nearby', label: 'Nearby Stops' },
                ]
              : [
                  { to: '/journey-planner', label: 'Journey Planner' },
                  { to: '/find-route', label: 'Find Route' },
                  { to: '/nearby', label: 'Nearby Stops' },
                ]),
          ].map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => isActive ? 'text-primary font-semibold' : 'text-gray-600'}>
              {label}
            </NavLink>
          ))}
          {isAdmin() && (
            <NavLink to="/admin" onClick={() => setMenuOpen(false)} className="text-gray-600">
              Admin Dashboard
            </NavLink>
          )}
          {isLoggedIn() ? (
            <>
              <NavLink to="/profile" onClick={() => setMenuOpen(false)} className="text-gray-600">
                My Profile
              </NavLink>
              <button onClick={handleLogout} className="btn-outline text-sm text-left">Logout</button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-outline text-sm py-1.5 px-4">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-sm py-1.5 px-4">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
