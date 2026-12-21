import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { Role } from '../types/auth'

interface RequireRoleProps {
  roles: Role[]
}

/** Inside RequireAuth: only the listed roles may open these pages. */
export function RequireRole({ roles }: RequireRoleProps) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/systems" replace />
  }

  return <Outlet />
}
