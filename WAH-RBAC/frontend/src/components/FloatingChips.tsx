import { SUBSYSTEMS } from '../subsystems/registry'

/** Short labels so the chips stay small. Keyed by the ids in the registry. */
const SHORT_NAMES: Record<string, string> = {
  evaluation: 'Evaluation',
  events: 'Events',
  payroll: 'Payroll',
  inventory: 'Inventory',
  masterform: 'Masterform',
}

/**
 * Small cards that float around the mascot on the login page, one per system.
 * Purely decorative: the real list of systems appears after sign-in.
 */
export function FloatingChips() {
  return (
    <div className="chips-float" aria-hidden="true">
      {SUBSYSTEMS.map((system, index) => {
        const Icon = system.icon
        return (
          <span
            key={system.id}
            className={`chip-float chip-float--${index + 1} motion`}
          >
            <span className="chip-float__icon">
              <Icon size={16} strokeWidth={2} />
            </span>
            {SHORT_NAMES[system.id] ?? system.name}
          </span>
        )
      })}
    </div>
  )
}
