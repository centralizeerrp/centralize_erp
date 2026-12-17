import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { applyMotion, getMotionEnabled, saveMotion } from '../utils/motion'

interface MotionToggleProps {
  className?: string
}

export function MotionToggle({ className = '' }: MotionToggleProps) {
  const [enabled, setEnabled] = useState(getMotionEnabled)

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    applyMotion(next)
    saveMotion(next)
  }

  const Icon = enabled ? Pause : Play

  return (
    <button
      type="button"
      className={`motion-toggle ${className}`.trim()}
      onClick={toggle}
      aria-pressed={enabled}
      title={enabled ? 'Turn animations off' : 'Turn animations on'}
    >
      <Icon size={14} aria-hidden="true" />
      Animations: {enabled ? 'On' : 'Off'}
    </button>
  )
}
