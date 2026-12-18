import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LogIn,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { DEMO_ACCOUNTS } from '../api/mockUsers'
import { USE_MOCK_AUTH } from '../api/client'
import { AuthShell } from '../components/AuthShell'
import { useAuth } from '../hooks/useAuth'
import { useLoading } from '../hooks/useLoading'
import { ROLE_LABELS } from '../utils/roles'

interface LocationState {
  from?: string
}

export function LoginPage() {
  const { user, login } = useAuth()
  const { run } = useLoading()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/systems" replace />
  }

  const redirectTo = (location.state as LocationState | null)?.from ?? '/systems'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    setError('')
    setSubmitting(true)
    try {
      await run('Signing you in…', () => login({ email, password }), {
        hint: 'Almost there. This only takes a moment.',
        steps: [
          'Verifying your account',
          'Loading your systems',
          'Applying your role access',
        ],
        minMs: 1500,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      headline="One sign-in for every WAH system."
      lead="Sign in once and open the systems your role is allowed to use."
    >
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

      <p className="auth-switch">
        New to WAH Systems? <Link to="/register">Create an account</Link>
      </p>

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
    </AuthShell>
  )
}
