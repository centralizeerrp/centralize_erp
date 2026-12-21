import { useState } from 'react'
import type { FormEvent } from 'react'
import { CircleAlert, CircleCheck, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const MIN_LENGTH = 8

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  autoComplete: string
  onChange: (value: string) => void
}

function PasswordField({
  id,
  label,
  value,
  autoComplete,
  onChange,
}: PasswordFieldProps) {
  const [show, setShow] = useState(false)

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field__password">
        <input
          id={id}
          name={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
        />
        <button
          type="button"
          className="field__toggle"
          onClick={() => setShow((current) => !current)}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {show ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  )
}

export function ChangePasswordPage() {
  const { user, changePassword } = useAuth()
  const navigate = useNavigate()

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!user) return null

  const forced = user.mustChangePassword === true

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    setDone(false)
    if (next.length < MIN_LENGTH) {
      setError(`Use at least ${MIN_LENGTH} characters for the new password.`)
      return
    }
    if (next === current) {
      setError('Choose a password that is different from the current one.')
      return
    }
    if (next !== confirm) {
      setError('The new passwords do not match.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      await changePassword({ currentPassword: current, newPassword: next })
      setCurrent('')
      setNext('')
      setConfirm('')
      if (forced) {
        navigate('/start', { replace: true })
      } else {
        setDone(true)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to change the password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="account-card">
      <h1 className="account-card__title">
        {forced ? 'Set your new password' : 'Change password'}
      </h1>
      <p className="account-card__text">
        {forced
          ? 'Your account was just approved. Replace the temporary password before you continue.'
          : 'Choose a new password for your WAH account.'}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <PasswordField
          id="current-password"
          label={forced ? 'Temporary password' : 'Current password'}
          value={current}
          autoComplete="current-password"
          onChange={setCurrent}
        />
        <PasswordField
          id="new-password"
          label="New password"
          value={next}
          autoComplete="new-password"
          onChange={setNext}
        />
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          value={confirm}
          autoComplete="new-password"
          onChange={setConfirm}
        />
        <p className="account-card__hint">
          At least {MIN_LENGTH} characters, and different from the current one.
        </p>

        <div className="form-error" role="alert" aria-live="polite">
          {error && (
            <>
              <CircleAlert size={16} aria-hidden="true" />
              <span>{error}</span>
            </>
          )}
        </div>
        {done && (
          <p className="form-success" role="status">
            <CircleCheck size={16} aria-hidden="true" />
            Password updated.
          </p>
        )}

        <button
          type="submit"
          className="btn btn--primary btn--block"
          disabled={submitting || current === '' || next === '' || confirm === ''}
        >
          {submitting ? (
            <>
              <LoaderCircle className="spin" size={18} aria-hidden="true" />
              Saving
            </>
          ) : (
            'Save new password'
          )}
        </button>
      </form>
    </div>
  )
}
