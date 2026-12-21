import { useNavigate } from 'react-router-dom'
import { ArrowRight, LayoutDashboard, Link2Off, UserCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePendingApprovals } from '../hooks/usePendingApprovals'
import { SUBSYSTEMS } from '../subsystems/registry'
import type { Subsystem } from '../types/subsystem'
import { greeting } from '../utils/greeting'
import { openSystem } from '../utils/openSystem'
import { isSuperAdmin, visibleSystems } from '../utils/roles'

/**
 * Shown right after sign in. It lists only what this person's role can use,
 * and lets them jump straight into one system or go to the dashboard.
 */
export function StartPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const superAdmin = user ? isSuperAdmin(user.role) : false
  const pending = usePendingApprovals(superAdmin)

  if (!user) return null

  const systems = visibleSystems(SUBSYSTEMS, user.role)
  const firstName = user.name.split(' ')[0]

  const open = (system: Subsystem) => {
    if (system.url === '') return
    openSystem(system.url, system.name)
    navigate('/systems')
  }

  return (
    <div className="start">
      <p className="start__eyebrow">
        {greeting()}, {firstName}
      </p>
      <h1 className="start__title">Where do you want to go?</h1>
      <p className="start__text">
        Open a system right away, or go to your dashboard to see everything your
        role can use.
      </p>

      <div className="start__grid">
        <button
          type="button"
          className="start-card start-card--main"
          onClick={() => navigate('/systems')}
        >
          <span className="start-card__icon" aria-hidden="true">
            <LayoutDashboard size={22} />
          </span>
          <span className="start-card__name">Go to dashboard</span>
          <span className="start-card__hint">
            See {systems.length} {systems.length === 1 ? 'system' : 'systems'}
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </button>

        {superAdmin && (
          <button
            type="button"
            className="start-card"
            onClick={() => navigate('/approvals')}
          >
            <span className="start-card__icon" aria-hidden="true">
              <UserCheck size={22} />
            </span>
            <span className="start-card__name">Account approvals</span>
            <span className="start-card__hint">
              {pending === null
                ? 'Review new accounts'
                : pending === 0
                  ? 'Nothing waiting'
                  : `${pending} waiting`}
            </span>
          </button>
        )}

        {systems.map((system) => {
          const Icon = system.icon
          const ready = system.url !== ''
          return (
            <button
              key={system.id}
              type="button"
              className={`start-card${ready ? '' : ' start-card--off'}`}
              aria-disabled={!ready}
              onClick={() => open(system)}
            >
              <span className="start-card__icon" aria-hidden="true">
                <Icon size={22} strokeWidth={1.75} />
              </span>
              <span className="start-card__name">{system.name}</span>
              <span className="start-card__hint">
                {ready ? (
                  <>
                    Open in a new tab
                    <ArrowRight size={16} aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <Link2Off size={15} aria-hidden="true" />
                    Link not set
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
