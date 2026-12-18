import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { MotionToggle } from '../components/MotionToggle'
import { RoleBadge } from '../components/RoleBadge'
import { useAuth } from '../hooks/useAuth'
import { useLoading } from '../hooks/useLoading'

export function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { run } = useLoading()

  const handleLogout = () => {
    void run(
      'Signing you out…',
      () => {
        logout()
        navigate('/login', { replace: true })
      },
      {
        hint: 'See you soon.',
        steps: [
          'Closing your session',
          'Clearing your saved sign-in',
          'Returning to sign in',
        ],
        minMs: 1200,
      },
    )
  }

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="app-header__brand">
          <Logo size={40} />
          <div>
            <p className="app-header__title">WAH Systems</p>
            <p className="app-header__subtitle">One place for every system</p>
          </div>
        </div>

        {user && (
          <div className="app-header__user">
            <div className="app-header__identity">
              <span className="app-header__name">{user.name}</span>
              <RoleBadge role={user.role} />
            </div>
            <MotionToggle className="motion-toggle--header" />
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handleLogout}
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
