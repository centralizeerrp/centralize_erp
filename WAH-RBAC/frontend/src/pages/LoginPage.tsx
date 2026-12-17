import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LogIn,
} from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { DEMO_ACCOUNTS } from '../api/mockUsers'
import { USE_MOCK_AUTH } from '../api/client'
import { ArcMotif } from '../components/ArcMotif'
import { FloatingChips } from '../components/FloatingChips'
import { Logo } from '../components/Logo'
import { MotionToggle } from '../components/MotionToggle'
import { Mascot } from '../components/Mascot'
import { useAuth } from '../hooks/useAuth'
import { ROLE_LABELS } from '../utils/roles'

interface LocationState {
  from?: string
}

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  const redirectTo = (location.state as LocationState | null)?.from ?? '/'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    setError('')
    setSubmitting(true)
    try {
      await login({ email, password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <aside className="login__brand">
        <ArcMotif className="login__arcs" />

        <div className="login__brand-top">
          <div className="login__logo">
            <Logo size={56} />
          </div>
          <h1 className="login__headline">
            One sign-in for every WAH system.
          </h1>
          <p className="login__lead">
            Sign in once and open the systems your role is allowed to use.
          </p>
        </div>

        <div className="stage" aria-hidden="true">
          <div className="stage__glow" />
          <div className="stage__panel" />
          <div className="stage__clip">
            <div className="stage__mascot-wrap">
              <Mascot className="stage__mascot motion" />
            </div>
          </div>
          <FloatingChips />
        </div>
      </aside>

      <section className="login__panel">
        <MotionToggle className="motion-toggle--corner" />
        <div className="login__card">
          <h2 className="login__title">Sign in</h2>
          <p className="login__subtitle">
            Use your WAH account to continue.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="name@wah.local"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="field__password">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="field__toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="form-error" role="alert" aria-live="polite">
              {error && (
                <>
                  <CircleAlert size={16} aria-hidden="true" />
                  <span>{error}</span>
                </>
              )}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--block"
              disabled={submitting || email === '' || password === ''}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    className="spin"
                    size={18}
                    aria-hidden="true"
                  />
                  Signing in
                </>
              ) : (
                <>
                  <LogIn size={18} aria-hidden="true" />
                  Sign in
                </>
              )}
            </button>
          </form>

          {USE_MOCK_AUTH && (
            <div className="demo">
              <p className="demo__title">Demo accounts</p>
              <p className="demo__text">
                The backend is not connected yet. Pick a role to fill the form.
              </p>
              <div className="demo__list">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    className="demo__button"
                    onClick={() => {
                      setEmail(account.email)
                      setPassword(account.password)
                      setError('')
                    }}
                  >
                    {ROLE_LABELS[account.role]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
