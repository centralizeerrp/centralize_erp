import { useMemo, useState } from 'react'
import { SearchX, Search } from 'lucide-react'
import { ArcMotif } from '../components/ArcMotif'
import { Mascot } from '../components/Mascot'
import { SystemCard } from '../components/SystemCard'
import { useAuth } from '../hooks/useAuth'
import { SUBSYSTEMS } from '../subsystems/registry'
import { ROLE_LABELS, canAccess } from '../utils/roles'
import { greeting } from '../utils/greeting'

type Filter = 'all' | 'mine'

export function HomePage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const role = user?.role ?? 'employee'

  const entries = useMemo(() => {
    const term = query.trim().toLowerCase()

    return SUBSYSTEMS.map((system) => ({
      system,
      allowed: canAccess(system, role),
    }))
      .filter(({ system, allowed }) => {
        if (filter === 'mine' && !allowed) return false
        if (term === '') return true
        return (
          system.name.toLowerCase().includes(term) ||
          system.description.toLowerCase().includes(term) ||
          system.project.toLowerCase().includes(term)
        )
      })
      .sort((a, b) => Number(b.allowed) - Number(a.allowed))
  }, [query, filter, role])

  const accessibleCount = SUBSYSTEMS.filter((system) =>
    canAccess(system, role),
  ).length

  if (!user) return null

  const firstName = user.name.split(' ')[0]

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
            With your {ROLE_LABELS[role]} role you can open{' '}
            <strong>{accessibleCount}</strong> of {SUBSYSTEMS.length} systems.
          </p>
        </div>

        <div className="hero__clip" aria-hidden="true">
          <div className="hero__glow" />
          <Mascot className="hero__mascot motion" />
        </div>
      </section>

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

        <div className="chips" role="group" aria-label="Filter systems">
          <button
            type="button"
            className="chip"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All systems
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={filter === 'mine'}
            onClick={() => setFilter('mine')}
          >
            My access
          </button>
        </div>
      </section>

      {entries.length > 0 ? (
        <section className="grid" aria-label="Systems">
          {entries.map(({ system, allowed }, index) => (
            <SystemCard
              key={system.id}
              system={system}
              allowed={allowed}
              index={index}
            />
          ))}
        </section>
      ) : (
        <div className="empty">
          <SearchX size={32} aria-hidden="true" />
          <p className="empty__title">No systems match your search</p>
          <p className="empty__text">
            Try a different word, or switch the filter to All systems.
          </p>
        </div>
      )}
    </div>
  )
}
