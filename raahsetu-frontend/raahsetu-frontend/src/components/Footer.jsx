import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Footer() {
  const { isAdmin } = useAuth()
  return (
    <footer className="bg-secondary text-white mt-16">
      <div className="max-w-4xl mx-auto px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

        <div className="flex flex-col items-center justify-center text-center md:text-left md:items-start">
          <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
            <div className="flex items-center gap-2">
              <img src="/RaahSetu_white_logo-removebg-preview.png" alt="Raahsetu" className="h-10 w-auto" />
            </div>
            <span className="text-xl font-extrabold text-primary">Raah</span>
            <span className="text-xl font-extrabold text-white">setu</span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed max-w-xs">
            Smart transit recommendation system for Ahmedabad. Helping newcomers navigate BRTS routes with ease.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center md:items-end md:text-right">
          <h4 className="font-semibold mb-3 text-orange-300">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm text-gray-300 text-center md:text-right">
            {isAdmin() ? (
              <>
                <Link to="/find-route" className="hover:text-primary transition-colors">Find Route</Link>
                <Link to="/routes" className="hover:text-primary transition-colors">Browse Routes</Link>
                <Link to="/stops" className="hover:text-primary transition-colors">Browse Stops</Link>
              </>
            ) : (
              <>
                <Link to="/journey-planner" className="hover:text-primary transition-colors">Journey Planner</Link>
                <Link to="/find-route" className="hover:text-primary transition-colors">Find Route</Link>
              </>
            )}
            <Link to="/nearby" className="hover:text-primary transition-colors">Nearby Stops</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-blue-800 text-center text-xs text-gray-400 py-4">
        © {new Date().getFullYear()} Raahsetu — Built for Ahmedabad 🏙️
      </div>
    </footer>
  )
}
