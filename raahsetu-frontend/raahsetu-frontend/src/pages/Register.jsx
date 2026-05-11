import { useMemo, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPostAuthRedirectPath } from '../utils/authRedirect'
import toast from 'react-hot-toast'

const NAME_ALLOWED = /^[a-zA-Z\s]*$/

function validateName(value) {
  const t = value.trim()
  if (!t) return 'Full name is required'
  if (value.length > 100) return 'Maximum 100 characters'
  if (/(.)\1{2,}/.test(value)) return 'Continuous identical characters not allowed'
  if (!NAME_ALLOWED.test(value)) return 'Only letters and spaces are allowed'
  if (t.length < 2) return 'At least 2 characters'
  return ''
}

function validateEmail(value) {
  const t = value.trim()
  if (!t) return 'Email is required'
  if (/(.)\1{2,}/.test(t)) return 'Continuous identical characters not allowed'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return 'Enter a valid email address'
  return ''
}

function validatePhone(value) {
  if (!value) return 'Phone number is required'
  if (/(.)\1{4,}/.test(value)) return 'Invalid phone number format'
  if (!/^\d{10}$/.test(value)) return 'Enter exactly 10 digits'
  return ''
}

function validateGender(value) {
  if (!value) return 'Please select gender'
  return ''
}

function validatePassword(value) {
  if (!value) return 'Password is required'
  if (value.length < 6) return 'At least 6 characters'
  if (/(.)\1{2,}/.test(value)) return 'Continuous identical characters not allowed'
  return ''
}

function validateConfirm(password, confirm) {
  if (!confirm) return 'Please confirm your password'
  if (confirm !== password) return 'Passwords do not match'
  return ''
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    password: '',
    confirm: '',
  })
  const [loading, setLoading] = useState(false)
  const [serverFieldErrors, setServerFieldErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo(() => ({
    name: validateName(form.name),
    email: validateEmail(form.email),
    phone: validatePhone(form.phone),
    gender: validateGender(form.gender),
    password: validatePassword(form.password),
    confirm: validateConfirm(form.password, form.confirm),
  }), [form])

  const isValid = useMemo(
    () => !Object.values(errors).some(Boolean),
    [errors]
  )

  const inputError = (field) =>
    serverFieldErrors[field] || ((touched[field] || submitted) ? errors[field] : '') || ''

  const fieldClass = (field) =>
    `input-field ${inputError(field) ? 'border-red-500 focus:ring-red-500/30' : ''}`

  const handleChange = (e) => {
    const { name, value } = e.target
    setServerFieldErrors((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })

    if (name === 'name') {
      const cleaned = value.replace(/[^a-zA-Z\s]/g, '')
      setForm((f) => ({ ...f, name: cleaned.slice(0, 100) }))
      return
    }
    if (name === 'phone') {
      const digits = value.replace(/\D/g, '').slice(0, 10)
      setForm((f) => ({ ...f, phone: digits }))
      return
    }
    
    setForm((f) => ({ ...f, [name]: value }))
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerFieldErrors({})
    setSubmitted(true)

    if (!isValid) {
      toast.error('Please fix the highlighted fields')
      return
    }

    setLoading(true)
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        gender: form.gender,
        password: form.password,
      })
      toast.success(`Welcome to Raahsetu, ${data.name}!`)
      navigate(getPostAuthRedirectPath(location.state), { replace: true })
    } catch (err) {
      const body = err.response?.data
      const msg = body?.message
      const data = body?.data

      if (data && typeof data === 'object' && !Array.isArray(data)) {
        setServerFieldErrors(data)
        const first = Object.values(data)[0]
        if (typeof first === 'string') toast.error(first)
        else toast.error(msg || 'Please check the form')
      } else {
        toast.error(msg || 'Registration failed. Try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-light">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <img src="/raahsetu-logo.png" alt="RaahSetu Logo" className="h-24 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-secondary mt-3">Create your account</h1>
         </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="name"
                  placeholder="Enter your name"
                  className={fieldClass('name')}
                  aria-invalid={!!inputError('name')}
                />
                {inputError('name') && (
                  <p className="text-xs text-red-600 mt-1">{inputError('name')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="email"
                  placeholder="Enter your email"
                  className={fieldClass('email')}
                  aria-invalid={!!inputError('email')}
                />
                {inputError('email') && (
                  <p className="text-xs text-red-600 mt-1">{inputError('email')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone number</label>
                <input
                  type="tel"
                  name="phone"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className={fieldClass('phone')}
                  aria-invalid={!!inputError('phone')}
                />
                {inputError('phone') && (
                  <p className="text-xs text-red-600 mt-1">{inputError('phone')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={fieldClass('gender')}
                  aria-invalid={!!inputError('gender')}
                >
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {inputError('gender') && (
                  <p className="text-xs text-red-600 mt-1">{inputError('gender')}</p>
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
                  autoComplete="new-password"
                  placeholder="Min 6 characters"
                  className={fieldClass('password')}
                  aria-invalid={!!inputError('password')}
                />
                {inputError('password') && (
                  <p className="text-xs text-red-600 mt-1">{inputError('password')}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
                <input
                  type="password"
                  name="confirm"
                  value={form.confirm}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className={fieldClass('confirm')}
                  aria-invalid={!!inputError('confirm')}
                />
                {inputError('confirm') && (
                  <p className="text-xs text-red-600 mt-1">{inputError('confirm')}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link to="/login" state={location.state} className="text-primary font-semibold hover:underline">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
