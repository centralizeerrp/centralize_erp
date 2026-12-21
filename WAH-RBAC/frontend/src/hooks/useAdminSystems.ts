import { useEffect, useState } from 'react'
import { listAdminSystems } from '../api/accessApi'
import type { SystemCode } from '../rbac/systems'
import { useAuth } from './useAuth'

/** The systems the signed-in person can give modules in; null while loading. */
export function useAdminSystems(): SystemCode[] | null {
  const { user } = useAuth()
  const [systems, setSystems] = useState<SystemCode[] | null>(null)

  useEffect(() => {
    if (!user) return
    let active = true
    listAdminSystems(user)
      .then((result) => {
        if (active) setSystems(result)
      })
      .catch(() => {
        if (active) setSystems([])
      })
    return () => {
      active = false
    }
  }, [user])

  return user ? systems : []
}
