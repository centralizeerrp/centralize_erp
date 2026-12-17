import type { LucideIcon } from 'lucide-react'
import type { Role } from './auth'

export interface Subsystem {
  /** Stable identifier, used as the React key. */
  id: string
  /** Name shown on the card. */
  name: string
  /** Name of the project / repository folder, shown as a small tag. */
  project: string
  description: string
  icon: LucideIcon
  /** Where the card opens. Empty string means "link not configured yet". */
  url: string
  /** Roles that are allowed to open this system. */
  allowedRoles: Role[]
}
