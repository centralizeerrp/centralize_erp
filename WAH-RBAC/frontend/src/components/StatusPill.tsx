import type { AccountStatus } from '../api/accountsApi'

const LABELS: Record<AccountStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
}

export function StatusPill({ status }: { status: AccountStatus }) {
  return (
    <span className={`status-pill status-pill--${status}`}>
      {LABELS[status]}
    </span>
  )
}
