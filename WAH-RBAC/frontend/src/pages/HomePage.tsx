import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search, SearchX, UserCheck } from 'lucide-react'
import { ArcMotif } from '../components/ArcMotif'
import { Mascot } from '../components/Mascot'
import { SystemCard } from '../components/SystemCard'
import { useAuth } from '../hooks/useAuth'
import { usePendingApprovals } from '../hooks/usePendingApprovals'
import { SUBSYSTEMS } from '../subsystems/registry'
import { ROLE_LABELS, isSuperAdmin, visibleSystems } from '../utils/roles'
import { greeting } from '../utils/greeting'

export function HomePage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')

  const role = user?.role ?? 'employee'
  const superAdmin = isSuperAdmin(role)
  const pending = usePendingApprovals(superAdmin)

  // Only the super admin sees every system. Everyone else sees just the
  // systems their own role can open.
  const systems = useMemo(() => visibleSystems(SUBSYSTEMS, role), [role])

  const entries = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term === '') return systems
    return systems.filter(
      (system) =>
        system.name.toLowerCase().includes(term) ||
        system.description.toLowerCase().includes(term) ||
        system.project.toLowerCase().includes(term),
    )
  }, [query, systems])

  if (!user) return null

  const firstName = user.name.split(' ')[0]
  const count = systems.length

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__bg">
          <ArcMotif className="hero__arcs" />
        </div>
        <div className="hero__content">
          <p className="hero__eyebrow">
            {greeting()}, {firstName}
          </p>
          <h1 className="hero__title">Your WAH systems</h1>
          <p className="hero__text">
            {superAdmin ? (
              <>
                As Super admin you can see all <strong>{count}</strong> systems.
              </>
            ) : (
              <>
                With your {ROLE_LABELS[role]} role you can open{' '}
                <strong>{count}</strong> {count === 1 ? 'system' : 'systems'}.
              </>
            )}
          </p>
        </div>

        <div className="hero__clip" aria-hidden="true">
          <div className="hero__glow" />
          <Mascot className="hero__mascot motion" />
        </div>
      </section>

      {superAdmin && pending !== null && pending > 0 && (
        <Link to="/approvals" className="notice">
          <span className="notice__icon" aria-hidden="true">
            <UserCheck size={20} />
          </span>
          <span className="notice__text">
            <strong>
              {pending} {pending === 1 ? 'account is' : 'accounts are'} waiting
              for your approval
            </strong>
            <span>HR created them in WAH Payroll. Review and approve.</span>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}

      <section className="toolbar" aria-label="Find a system">
        <div className="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search systems"
            aria-label="Search systems"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </section>

      {entries.length > 0 ? (
        <section className="grid" aria-label="Systems">
          {entries.map((system, index) => (
            <SystemCard
              key={system.id}
              system={system}
              allowed
              index={index}
            />
          ))}
        </section>
      ) : (
        <div className="empty">
          <SearchX size={32} aria-hidden="true" />
          <p className="empty__title">
            {count === 0 ? 'No systems for your role yet' : 'No systems match your search'}
          </p>
          <p className="empty__text">
            {count === 0
              ? 'Ask your admin to give your role access to a system.'
              : 'Try a different word.'}
          </p>
        </div>
      )}
    </div>
  )
}
