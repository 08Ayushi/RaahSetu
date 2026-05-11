import { useState, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPostAuthRedirectPath } from '../utils/authRedirect'
import toast from 'react-hot-toast'

function validateEmail(value) {
  const t = value.trim()
  if (!t) return 'Email is required'
  if (/(.)\1{2,}/.test(t)) return 'Continuous identical characters not allowed'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return 'Enter a valid email address'
  return ''
}

function validatePassword(value) {
  if (!value) return 'Password is required'
  if (value.length < 6) return 'At least 6 characters'
  if (/(.)\1{2,}/.test(value)) return 'Continuous identical characters not allowed'
  return ''
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(() => ({
    email: validateEmail(form.email),
    password: validatePassword(form.password),
  }), [form])

  const isValid = useMemo(
    () => !Object.values(errors).some(Boolean),
    [errors]
  )

  const inputError = (field) =>
    ((touched[field] || submitted) ? errors[field] : '') || ''

  const fieldClass = (field) =>
    `input-field ${inputError(field) ? 'border-red-500 focus:ring-red-500/30' : ''}`

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (!isValid) {
      toast.error('Please fix the highlighted fields')
      return
    }

    setLoading(true)
    try {
      const data = await login(form.email, form.password)
      toast.success(`Welcome back, ${data.name}! 🚌`)
      navigate(getPostAuthRedirectPath(location.state), { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-light">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/raahsetu-logo.png" alt="Raahsetu" className="h-16 w-auto mx-auto" />
          <h1 className="text-2xl font-bold text-secondary mt-3">Welcome back!</h1>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter your email"
                className={fieldClass('email')}
                aria-invalid={!!inputError('email')}
              />
              {inputError('email') && (
                <p className="text-xs text-red-600 mt-1">{inputError('email')}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="••••••••"
                className={fieldClass('password')}
                aria-invalid={!!inputError('password')}
              />
              {inputError('password') && (
                <p className="text-xs text-red-600 mt-1">{inputError('password')}</p>
              )}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Don't have an account?{' '}
            <Link to="/register" state={location.state} className="text-primary font-semibold hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
