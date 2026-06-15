import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setCurrentAdmin } from '@/store/slices/adminUserSlice'
import { MOCK_CREDENTIALS } from '@/lib/mockAdminData'

export default function AdminLogin() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const adminUsers = useAppSelector((s) => s.adminUsers.adminUsers)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Already logged in → redirect
  useEffect(() => {
    if (currentAdminId) {
      navigate('/admin', { replace: true })
    }
  }, [currentAdminId, navigate])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Simulate small network delay
    await new Promise((r) => setTimeout(r, 400))

    const expectedPassword = MOCK_CREDENTIALS[email.toLowerCase()]
    if (!expectedPassword || expectedPassword !== password) {
      setError('Invalid email or password. Try: rahul@carwashadmin.com / admin123')
      setLoading(false)
      return
    }

    const user = adminUsers.find((a) => a.email.toLowerCase() === email.toLowerCase())
    if (!user || !user.isActive) {
      setError('Account not found or deactivated.')
      setLoading(false)
      return
    }

    dispatch(setCurrentAdmin(user.id))
    navigate('/admin', { replace: true })
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-admin-dark flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-2xl mb-4">
            <Car className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">CarWash Admin</h1>
          <p className="text-slate-400 text-sm mt-1">Super Admin Portal</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-5">Sign in</h2>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@carwashadmin.com"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="btn-primary w-full justify-center py-2.5 disabled:opacity-50"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-2xs text-slate-500 font-semibold mb-1">Demo Credentials</p>
            <div className="space-y-0.5">
              {Object.keys(MOCK_CREDENTIALS).map((email) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => { setEmail(email); setPassword(MOCK_CREDENTIALS[email]) }}
                  className="block text-2xs text-blue-600 hover:text-blue-800 font-mono text-left"
                >
                  {email}
                </button>
              ))}
            </div>
            <p className="text-2xs text-slate-400 mt-1">Password: admin123 (click to autofill)</p>
          </div>
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          CarWash Network Admin Portal · v0.1.0
        </p>
      </div>
    </div>
  )
}
