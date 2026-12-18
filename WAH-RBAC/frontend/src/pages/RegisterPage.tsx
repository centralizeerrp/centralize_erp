import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  UserPlus,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { useAuth } from '../hooks/useAuth'

const MIN_PASSWORD_LENGTH = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface FormValues {
  name: string
  email: string
  password: string
  confirm: string
}

/** Returns the first problem found, or an empty string when the form is valid. */
function validate(values: FormValues): string {
  if (values.name.trim().length < 2) {
    return 'Enter your full name.'
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    return 'Enter a valid email address.'
  }
  if (values.password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (values.password !== values.confirm) {
    return 'The two passwords do not match.'
  }
  return ''
}

export function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/systems" replace />
  }

  const update = (field: keyof FormValues) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const problem = validate(values)
    if (problem) {
      setError(problem)
      return
    }

    setSubmitting(true)
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      // Registering also signs the user in, so go straight to the landing page.
      navigate('/systems', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.')
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      headline="Create your WAH account."
      lead="Register once, then open every WAH system your role allows."
    >
      <h2 className="login__title">Register</h2>
      <p className="login__subtitle">
        New accounts start with Employee access.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Juan Dela Cruz"
            value={values.name}
            onChange={(event) => update('name')(event.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@wah.local"
            value={values.email}
            onChange={(event) => update('email')(event.target.value)}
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
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              value={values.password}
              onChange={(event) => update('password')(event.target.value)}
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

        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            name="confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Type the password again"
            value={values.confirm}
            onChange={(event) => update('confirm')(event.target.value)}
            required
          />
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
          disabled={submitting}
        >
          {submitting ? (
            <>
              <LoaderCircle className="spin" size={18} aria-hidden="true" />
              Creating account
            </>
          ) : (
            <>
              <UserPlus size={18} aria-hidden="true" />
              Create account
            </>
          )}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  )
}
