import { ShieldCheck } from 'lucide-react'
import type { Role } from '../types/auth'
import { ROLE_LABELS } from '../utils/roles'

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className="role-badge">
      <ShieldCheck size={14} aria-hidden="true" />
      {ROLE_LABELS[role]}
    </span>
  )
}
