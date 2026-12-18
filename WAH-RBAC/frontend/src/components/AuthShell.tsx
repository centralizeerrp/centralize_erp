import type { ReactNode } from 'react'
import { ArcMotif } from './ArcMotif'
import { FloatingChips } from './FloatingChips'
import { Logo } from './Logo'
import { Mascot } from './Mascot'
import { MotionToggle } from './MotionToggle'

interface AuthShellProps {
  headline: string
  lead: string
  children: ReactNode
}

/** Shared two-column layout for the login and register pages. */
export function AuthShell({ headline, lead, children }: AuthShellProps) {
  return (
    <div className="login">
      <aside className="login__brand">
        <ArcMotif className="login__arcs" />

        <div className="login__brand-top">
          <div className="login__logo">
            <Logo size={56} />
          </div>
          <h1 className="login__headline">{headline}</h1>
          <p className="login__lead">{lead}</p>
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
        <div className="login__card">{children}</div>
      </section>
    </div>
  )
}
