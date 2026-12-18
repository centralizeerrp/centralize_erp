import type { CSSProperties, MouseEvent } from 'react'
import { ArrowUpRight, Link2Off, Lock } from 'lucide-react'
import type { Subsystem } from '../types/subsystem'
import { openSystem } from '../utils/openSystem'
import { formatRoles } from '../utils/roles'

interface SystemCardProps {
  system: Subsystem
  /** Whether the signed-in user's role may open this system. */
  allowed: boolean
  /** Position in the grid, used to stagger the entrance animation. */
  index?: number
}

export function SystemCard({ system, allowed, index = 0 }: SystemCardProps) {
  const style = { '--i': index } as CSSProperties
  const Icon = system.icon
  const hasUrl = system.url !== ''
  const openable = allowed && hasUrl

  const handleOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    // Keep the browser's own behavior for ctrl/cmd/shift/middle clicks.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
      return
    }
    event.preventDefault()
    openSystem(system.url, system.name)
  }

  const body = (
    <>
      <div className="card__top">
        <span className="card__icon" aria-hidden="true">
          <Icon size={24} strokeWidth={1.75} />
        </span>
        <span className="card__project">{system.project}</span>
      </div>

      <h2 className="card__title">{system.name}</h2>
      <p className="card__text">{system.description}</p>

      <div className="card__footer">
        <span className="card__roles">
          Access: {formatRoles(system.allowedRoles)}
        </span>

        {openable && (
          <span className="card__action">
            Open system
            <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        )}
        {allowed && !hasUrl && (
          <span className="card__state">
            <Link2Off size={15} aria-hidden="true" />
            Link not set
          </span>
        )}
        {!allowed && (
          <span className="card__state">
            <Lock size={15} aria-hidden="true" />
            Not available for your role
          </span>
        )}
      </div>
    </>
  )

  if (openable) {
    return (
      <a
        className="card card--link"
        style={style}
        href={system.url}
        onClick={handleOpen}
        target="_blank"
        rel="noopener noreferrer"
      >
        {body}
      </a>
    )
  }

  return (
    <div
      className={allowed ? 'card card--pending' : 'card card--locked'}
      style={style}
      aria-disabled="true"
    >
      {body}
    </div>
  )
}
