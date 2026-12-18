import { useState } from 'react'
import type { PointerEvent } from 'react'
import {
  ArrowRight,
  Check,
  LayoutGrid,
  Lock,
  LogIn,
  UserPlus,
} from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { ArcMotif } from '../components/ArcMotif'
import { FloatingChips } from '../components/FloatingChips'
import { Logo } from '../components/Logo'
import { Mascot } from '../components/Mascot'
import { MotionToggle } from '../components/MotionToggle'
import { useAuth } from '../hooks/useAuth'
import { SUBSYSTEMS } from '../subsystems/registry'
import type { Role } from '../types/auth'
import { ROLE_LABELS, canAccess } from '../utils/roles'

const ROLES: Role[] = ['admin', 'hr', 'supervisor', 'employee']

const STEPS = [
  {
    icon: UserPlus,
    title: 'Create an account',
    text: 'Register with your name and email. New accounts start with Employee access.',
  },
  {
    icon: LogIn,
    title: 'Sign in once',
    text: 'One login works for every WAH system. There is no need to remember five.',
  },
  {
    icon: LayoutGrid,
    title: 'Open what your role allows',
    text: 'Your home page lists every system and opens the ones your role can use.',
  },
]

/** Public front page. People who are already signed in go straight to their systems. */
export function LandingPage() {
  const { user } = useAuth()
  const [role, setRole] = useState<Role>('employee')

  if (user) {
    return <Navigate to="/systems" replace />
  }

  // Moves the spotlight in the hero to follow the pointer.
  const handleHeroPointer = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`)
  }

  const openCount = SUBSYSTEMS.filter((system) =>
    canAccess(system, role),
  ).length

  return (
    <div className="land">
      <header className="land-header">
        <div className="land-header__inner">
          <div className="app-header__brand">
            <Logo size={40} />
            <div>
              <p className="app-header__title">WAH Systems</p>
              <p className="app-header__subtitle">One place for every system</p>
            </div>
          </div>

          <nav className="land-header__actions" aria-label="Account">
            <MotionToggle className="motion-toggle--header" />
            <Link to="/login" className="btn btn--ghost">
              Sign in
            </Link>
            <Link to="/register" className="btn btn--primary">
              Register
            </Link>
          </nav>
        </div>
      </header>

      <main className="land-main">
        <section
          className="hero hero--landing"
          onPointerMove={handleHeroPointer}
        >
          <div className="hero__bg">
            <ArcMotif className="hero__arcs" />
          </div>
          <div className="hero__content">
            <h1 className="hero__title">
              Every WAH system.
              <br />
              One sign-in.
            </h1>
            <p className="hero__text">
              Evaluation, events, payroll, inventory, and master forms live
              behind a single account. Sign in and open the systems your role
              is allowed to use.
            </p>
            <div className="hero__actions">
              <Link to="/register" className="btn btn--light">
                Create an account
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/login" className="btn btn--outline-light">
                Sign in
              </Link>
            </div>
            <p className="hero__facts">
              {SUBSYSTEMS.length} systems, {ROLES.length} roles, one account.
            </p>
          </div>
          <div className="hero__chips" aria-hidden="true">
            <FloatingChips />
          </div>
          <div className="hero__clip" aria-hidden="true">
            <div className="hero__glow" />
            <Mascot className="hero__mascot motion" />
          </div>
        </section>

        <section className="explorer" aria-labelledby="explorer-title">
          <div className="explorer__intro">
            <h2 id="explorer-title" className="land-title">
              What can your role open?
            </h2>
            <p className="land-lead">
              Pick a role to see which systems it can use.
            </p>

            <div className="role-picker" role="group" aria-label="Role">
              {ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="role-picker__item"
                  aria-pressed={role === item}
                  onClick={() => setRole(item)}
                >
                  {ROLE_LABELS[item]}
                </button>
              ))}
            </div>

            <div className="meter" aria-hidden="true">
              {SUBSYSTEMS.map((system, index) => (
                <span
                  key={system.id}
                  className={`meter__seg${index < openCount ? ' meter__seg--on' : ''}`}
                />
              ))}
            </div>

            <p className="explorer__summary" aria-live="polite">
              <strong>{ROLE_LABELS[role]}</strong> can open{' '}
              <strong>{openCount}</strong> of {SUBSYSTEMS.length} systems.
            </p>
          </div>

          <ul className="access-list">
            {SUBSYSTEMS.map((system) => {
              const Icon = system.icon
              const allowed = canAccess(system, role)
              return (
                <li
                  key={system.id}
                  className={`access-row${allowed ? '' : ' access-row--off'}`}
                >
                  <span className="access-row__icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                  <div className="access-row__body">
                    <p className="access-row__name">{system.name}</p>
                    <p className="access-row__text">{system.description}</p>
                  </div>
                  <span className="access-row__state">
                    {allowed ? (
                      <>
                        <Check size={16} aria-hidden="true" />
                        Can open
                      </>
                    ) : (
                      <>
                        <Lock size={15} aria-hidden="true" />
                        Not available
                      </>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="journey" aria-labelledby="journey-title">
          <h2 id="journey-title" className="land-title">
            Getting started takes three steps
          </h2>
          <ol className="journey__steps">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <li key={step.title} className="journey__step">
                  <span className="journey__marker">
                    <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                    <span className="journey__count">{index + 1}</span>
                  </span>
                  <h3 className="journey__title">{step.title}</h3>
                  <p className="journey__text">{step.text}</p>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="land-cta">
          <div>
            <h2 className="land-cta__title">Ready to open your systems?</h2>
            <p className="land-cta__text">
              Create an account, or sign in if you already have one.
            </p>
          </div>
          <div className="land-cta__actions">
            <Link to="/register" className="btn btn--light">
              Create an account
            </Link>
            <Link to="/login" className="btn btn--outline-light">
              Sign in
            </Link>
          </div>
        </section>
      </main>

      <footer className="land-footer">
        <div className="land-footer__inner">
          <div className="land-footer__brand">
            <Logo size={32} />
            <p>WAH Systems. Access is based on your role.</p>
          </div>
          <nav className="land-footer__links" aria-label="Footer">
            <Link to="/login">Sign in</Link>
            <Link to="/register">Register</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
