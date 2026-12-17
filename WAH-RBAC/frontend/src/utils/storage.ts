import type { Session } from '../types/auth'

const SESSION_KEY = 'wah.session'

/**
 * The session lives in sessionStorage, so it is cleared when the tab closes.
 * Every access is wrapped in try/catch because browsers can block storage
 * (private windows, strict privacy settings).
 */
export function readSession(): Session | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

export function writeSession(session: Session): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    /* storage unavailable: the session just won't survive a refresh */
  }
}

export function clearSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* nothing to clear */
  }
}
