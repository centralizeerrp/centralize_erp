import type { AccessLevel } from '../api/accessApi'
import { SYSTEMS } from '../rbac/systems'
import type { SystemCode } from '../rbac/systems'

export type AccessChoice = Partial<Record<SystemCode, AccessLevel>>

interface SystemAccessPickerProps {
  value: AccessChoice
  disabled?: boolean
  onChange: (next: AccessChoice) => void
}

/** Switch each system on, then pick User or Admin for it. */
export function SystemAccessPicker({
  value,
  disabled = false,
  onChange,
}: SystemAccessPickerProps) {
  const count = Object.keys(value).length

  const toggle = (code: SystemCode, on: boolean) => {
    const next = { ...value }
    if (on) next[code] = 'user'
    else delete next[code]
    onChange(next)
  }

  return (
    <fieldset className="access-picker" disabled={disabled}>
      <legend className="access-picker__head">
        <span>System access</span>
        <span className="access-picker__count">
          {count} of {SYSTEMS.length} systems
        </span>
      </legend>

      <ul className="access-picker__list">
        {SYSTEMS.map((system) => {
          const level = value[system.code]
          return (
            <li
              key={system.code}
              className={level ? 'access-picker__row is-on' : 'access-picker__row'}
            >
              <label className="access-picker__toggle">
                <input
                  type="checkbox"
                  role="switch"
                  checked={Boolean(level)}
                  onChange={(event) => toggle(system.code, event.target.checked)}
                />
                <span className="switch" aria-hidden="true" />
                <span>
                  <span className="access-picker__name">{system.name}</span>
                  <span className="access-picker__meta">
                    {system.modules.length} modules
                  </span>
                </span>
              </label>

              {level && (
                <div
                  className="segmented"
                  role="group"
                  aria-label={`${system.name} access`}
                >
                  {(['user', 'admin'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={level === option}
                      onClick={() => onChange({ ...value, [system.code]: option })}
                    >
                      {option === 'user' ? 'User' : 'Admin'}
                    </button>
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <p className="access-picker__note">
        Admins give modules to people in their system. Users get the modules
        their system admin gives them.
      </p>
    </fieldset>
  )
}
