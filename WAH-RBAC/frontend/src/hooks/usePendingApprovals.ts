import { useEffect, useState } from 'react'
import { listAccountRequests } from '../api/accountsApi'

/** Number of accounts waiting for approval, or null while unknown. */
export function usePendingApprovals(enabled: boolean): number | null {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    if (!enabled) return
    let active = true
    listAccountRequests()
      .then((items) => {
        if (active) {
          setCount(items.filter((item) => item.status === 'pending').length)
        }
      })
      .catch(() => {
        /* the count is a nicety: stay quiet if it cannot load */
      })
    return () => {
      active = false
    }
  }, [enabled])

  return enabled ? count : null
}
