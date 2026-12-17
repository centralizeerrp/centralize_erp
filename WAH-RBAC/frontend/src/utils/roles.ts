import type { Role } from '../types/auth'
import type { Subsystem } from '../types/subsystem'

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  hr: 'HR',
  supervisor: 'Supervisor',
  employee: 'Employee',
}

export function canAccess(system: Subsystem, role: Role): boolean {
  return system.allowedRoles.includes(role)
}

export function formatRoles(roles: Role[]): string {
  return roles.map((role) => ROLE_LABELS[role]).join(', ')
}
