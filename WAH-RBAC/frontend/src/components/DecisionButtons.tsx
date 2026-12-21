import { Check, X } from 'lucide-react'
import type { Decision } from '../api/accountsApi'

interface DecisionButtonsProps {
  name: string
  onDecide: (action: Decision) => void
}

/** Approve and Reject. Both only open the confirmation modal. */
export function DecisionButtons({ name, onDecide }: DecisionButtonsProps) {
  return (
    <div className="decide">
      <button
        type="button"
        className="btn btn--primary"
        aria-label={`Approve ${name}`}
        onClick={() => onDecide('approve')}
      >
        <Check size={16} aria-hidden="true" />
        Approve
      </button>
      <button
        type="button"
        className="btn btn--ghost"
        aria-label={`Reject ${name}`}
        onClick={() => onDecide('reject')}
      >
        <X size={16} aria-hidden="true" />
        Reject
      </button>
    </div>
  )
}
