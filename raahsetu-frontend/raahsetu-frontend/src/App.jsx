import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { ProtectedRoute, AdminRoute, AdminBrowseRoute } from './components/ProtectedRoute'
import JourneyPlanner from './pages/JourneyPlanner'

import Home          from './pages/Home'
import Login         from './pages/Login'
import Register      from './pages/Register'
import RouteFinder   from './pages/RouteFinder'
import RoutesList    from './pages/RoutesList'
import RouteDetail   from './pages/RouteDetail'
import StopsList     from './pages/StopsList'
import NearbyStops   from './pages/NearbyStops'
import Profile       from './pages/Profile'

import AdminDashboard from './pages/admin/AdminDashboard'
import ManageStops    from './pages/admin/ManageStops'
import ManageRoutes   from './pages/admin/ManageRoutes'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/"           element={<Home />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/find-route" element={
            <ProtectedRoute><RouteFinder /></ProtectedRoute>
          } />
          <Route path="/journey-planner" element={
            <ProtectedRoute><JourneyPlanner /></ProtectedRoute>
          } />
          <Route path="/routes" element={
            <AdminBrowseRoute><RoutesList /></AdminBrowseRoute>
          } />
          <Route path="/routes/:id" element={
            <AdminBrowseRoute><RouteDetail /></AdminBrowseRoute>
          } />
          <Route path="/stops" element={
            <AdminBrowseRoute><StopsList /></AdminBrowseRoute>
          } />
          <Route path="/nearby" element={
            <ProtectedRoute><NearbyStops /></ProtectedRoute>
          } />

          {/* Protected — logged in users */}
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />

          {/* Admin only */}
          <Route path="/admin" element={
            <AdminRoute><AdminDashboard /></AdminRoute>
          } />
          <Route path="/admin/stops" element={
            <AdminRoute><ManageStops /></AdminRoute>
          } />
          <Route path="/admin/routes" element={
            <AdminRoute><ManageRoutes /></AdminRoute>
          } />

          {/* 404 */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center py-32 text-gray-400">
              <p className="text-6xl mb-4">🚌</p>
              <p className="text-2xl font-bold text-secondary">Page Not Found</p>
              <p className="text-sm mt-2">This route doesn't exist — pun intended.</p>
              <a href="/" className="btn-primary mt-6">Go Home</a>
            </div>
          } />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}
