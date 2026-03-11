import { useState } from 'react'
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/useAuthStore'

export function LoginPage() {
  const { login, error, clearError } = useAuthStore()
  const navigate = useNavigate()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 400))
    const ok = login(email, password)
    setLoading(false)
    if (ok) navigate('/')
  }

  const demoAccounts = [
    { label: 'Super Admin',      email: 'superadmin@email.com' },
    { label: 'Highlevel Staff',  email: 'highlevel@email.com' },
    { label: 'Wurukum Staff',    email: 'wurukum@email.com' },
  ]

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-accent mb-4">
            <span className="text-white text-sm font-bold">MC</span>
          </div>
          <h1 className="text-xl font-semibold text-white">Mr. Chicken OS</h1>
          <p className="text-sm text-muted mt-1">Sign in to continue</p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted font-medium">Email</label>
              <div className="relative">
                <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                  autoComplete="email"
                  className="w-full bg-surfaceAlt border border-border rounded-md pl-8 pr-3 py-2 text-sm text-white placeholder-muted focus:outline-none focus:ring-1 focus:ring-accent/60 focus:border-accent/60 transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted font-medium">Password</label>
              <div className="relative">
                <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Any password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-surfaceAlt border border-border rounded-md pl-8 pr-3 py-2 text-sm text-white placeholder-muted focus:outline-none focus:ring-1 focus:ring-accent/60 focus:border-accent/60 transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 bg-danger/8 border border-danger/20 rounded-md">
                <AlertCircle size={13} className="text-danger flex-shrink-0" />
                <p className="text-xs text-danger">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accentHover disabled:opacity-50 text-white text-sm font-medium rounded-md py-2.5 transition-colors mt-1"
            >
              {loading
                ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <LogIn size={14} />
              }
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 pt-4 border-t border-border">
            <p className="text-[11px] text-muted mb-2 text-center">Demo accounts</p>
            <div className="space-y-1">
              {demoAccounts.map(({ label, email: e }) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmail(e)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-md bg-surfaceAlt hover:bg-white/5 transition-colors text-left"
                >
                  <span className="text-xs text-muted">{label}</span>
                  <span className="text-xs text-dim font-mono">{e}</span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-muted/50 text-center mt-2">Any password accepted</p>
          </div>
        </div>
      </div>
    </div>
  )
}
