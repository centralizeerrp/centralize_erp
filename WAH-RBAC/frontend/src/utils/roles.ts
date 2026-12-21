import type { Role } from '../types/auth'
import type { Subsystem } from '../types/subsystem'

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: 'Super admin',
  admin: 'Admin',
  hr: 'HR',
  supervisor: 'Supervisor',
  employee: 'Employee',
}

export function isSuperAdmin(role: Role): boolean {
  return role === 'superadmin'
}

/** A super admin can open every system; everyone else only their own. */
export function canAccess(system: Subsystem, role: Role): boolean {
  return isSuperAdmin(role) || system.allowedRoles.includes(role)
}

/**
 * The systems a person is allowed to see. Only the super admin sees every
 * system; every other role sees only the systems their role can open.
 */
export function visibleSystems(systems: Subsystem[], role: Role): Subsystem[] {
  return systems.filter((system) => canAccess(system, role))
}

export function formatRoles(roles: Role[]): string {
  return roles.map((role) => ROLE_LABELS[role]).join(', ')
}
