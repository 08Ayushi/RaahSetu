import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Requires logged-in user
export const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth()
  const location = useLocation()
  return isLoggedIn() ? children : <Navigate to="/login" state={{ from: location }} replace />
}

// Requires ADMIN role
export const AdminRoute = ({ children }) => {
  const { isLoggedIn, isAdmin } = useAuth()
  const location = useLocation()
  if (!isLoggedIn()) return <Navigate to="/login" state={{ from: location }} replace />
  if (!isAdmin()) return <Navigate to="/" replace />
  return children
}

// Routes / stops browse pages — admins only; others go to journey planner
export const AdminBrowseRoute = ({ children }) => {
  const { isAdmin } = useAuth()
  if (!isAdmin()) return <Navigate to="/find-route" replace />
  return children
}
