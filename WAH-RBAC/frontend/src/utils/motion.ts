const MOTION_KEY = 'wah.motion'

/** Saved choice, or null when the user never picked one. */
function readChoice(): 'on' | 'off' | null {
  try {
    const value = window.localStorage.getItem(MOTION_KEY)
    return value === 'on' || value === 'off' ? value : null
  } catch {
    return null
  }
}

/**
 * Animations are on by default. They start off when the user's OS asks for
 * reduced motion, unless the user has chosen otherwise with the toggle.
 */
export function getMotionEnabled(): boolean {
  const choice = readChoice()
  if (choice) return choice === 'on'
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Sets data-motion on <html> so the stylesheet can switch animations off. */
export function applyMotion(enabled: boolean): void {
  document.documentElement.dataset.motion = enabled ? 'on' : 'off'
}

export function saveMotion(enabled: boolean): void {
  try {
    window.localStorage.setItem(MOTION_KEY, enabled ? 'on' : 'off')
  } catch {
    /* storage unavailable: the choice lasts until the page is closed */
  }
}
