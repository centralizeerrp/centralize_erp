import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  X,
} from 'lucide-react'
import {
  MOCK_TEMP_PASSWORD,
  approveAccountRequest,
  listAccountRequests,
  rejectAccountRequest,
} from '../api/accountsApi'
import type {
  AccountRequest,
  AccountStatus,
  Decision,
} from '../api/accountsApi'
import { USE_MOCK_AUTH } from '../api/client'
import { AccountDetailsModal } from '../components/AccountDetailsModal'
import { ArcMotif } from '../components/ArcMotif'
import { ConfirmModal } from '../components/ConfirmModal'
import { DecisionButtons } from '../components/DecisionButtons'
import { Mascot } from '../components/Mascot'
import { RoleBadge } from '../components/RoleBadge'
import { StatusPill } from '../components/StatusPill'
import { SystemAccessPicker } from '../components/SystemAccessPicker'
import type { AccessChoice } from '../components/SystemAccessPicker'
import type { SystemCode } from '../rbac/systems'
import { timeAgo } from '../utils/time'

type Filter = AccountStatus | 'all'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All' },
]

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

/** Super admin only: approve or reject the accounts HR created in Payroll. */
export function ApprovalsPage() {
  const [items, setItems] = useState<AccountRequest[] | null>(null)
  const [filter, setFilter] = useState<Filter>('pending')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<{
    item: AccountRequest
    action: Decision
  } | null>(null)
  const [details, setDetails] = useState<AccountRequest | null>(null)
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [access, setAccess] = useState<AccessChoice>({})

  useEffect(() => {
    let active = true
    listAccountRequests()
      .then((result) => {
        if (active) setItems(result)
      })
      .catch((err: unknown) => {
        if (active) {
          setItems([])
          setError(err instanceof Error ? err.message : 'Unable to load.')
        }
      })
    return () => {
      active = false
    }
  }, [])

  const counts = useMemo(() => {
    const base = { pending: 0, approved: 0, rejected: 0, all: 0 }
    for (const item of items ?? []) {
      base[item.status] += 1
      base.all += 1
    }
    return base
  }, [items])

  const visible = (items ?? []).filter(
    (item) => filter === 'all' || item.status === filter,
  )

  const grantCount = Object.keys(access).length

  const ask = (item: AccountRequest, action: Decision) => {
    setActionError('')
    setMessage('')
    setDetails(null)
    setAccess({})
    setPending({ item, action })
  }

  const decide = async (id: string, action: Decision) => {
    setBusy(true)
    setActionError('')
    try {
      const grants = (Object.keys(access) as SystemCode[]).map((system) => ({
        system,
        level: access[system] ?? 'user',
      }))
      const updated =
        action === 'approve'
          ? await approveAccountRequest(id, grants)
          : await rejectAccountRequest(id)
      setItems((current) =>
        current
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : current,
      )
      setPending(null)
      setMessage(`${updated.name} was ${updated.status}.`)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="approvals">
      <section className="hero">
        <div className="hero__bg">
          <ArcMotif className="hero__arcs" />
        </div>
        <div className="hero__content">
          {items !== null && counts.pending > 0 && (
            <p className="hero__eyebrow">
              {counts.pending}{' '}
              {counts.pending === 1 ? 'account is' : 'accounts are'} waiting for
              your approval
            </p>
          )}
          <h1 className="hero__title">Account approvals</h1>
          <p className="hero__text">
            HR creates accounts in WAH Payroll. Review each one here before the
            person can sign in.
          </p>
        </div>
        <div className="hero__clip" aria-hidden="true">
          <div className="hero__glow" />
          <Mascot className="hero__mascot motion" />
        </div>
      </section>

      <div className="toolbar">
        <div
          className="chips approvals__filters"
          role="group"
          aria-label="Filter requests"
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label} <strong>{counts[item.id]}</strong>
            </button>
          ))}
        </div>
      </div>

      <div role="status">
        {message && (
          <p className="form-success">
            <CircleCheck size={16} aria-hidden="true" />
            <span>{message}</span>
          </p>
        )}
      </div>

      {error && (
        <div className="form-error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {items === null ? (
        <p className="approvals__loading">
          <LoaderCircle className="spin" size={18} aria-hidden="true" /> Loading
          requests
        </p>
      ) : visible.length === 0 ? (
        <div className="empty">
          <Check size={32} aria-hidden="true" />
          <p className="empty__title">
            {filter === 'pending' ? 'All caught up' : 'Nothing here'}
          </p>
          <p className="empty__text">
            {filter === 'pending'
              ? 'No accounts are waiting for approval.'
              : 'No requests match this filter.'}
          </p>
        </div>
      ) : (
        <ul className="grid approvals__grid">
          {visible.map((item, index) => (
            <li
              key={item.id}
              className="card card--link person-card"
              style={{ '--i': index } as CSSProperties}
            >
              <div className="card__top">
                <span
                  className="card__icon person-card__initials"
                  aria-hidden="true"
                >
                  {initials(item.name)}
                </span>
                <RoleBadge role={item.role} />
              </div>

              <button
                type="button"
                className="person-card__open"
                aria-haspopup="dialog"
                onClick={() => setDetails(item)}
              >
                <span className="person-card__who">
                  <span className="card__title person-card__name">
                    {item.name}
                  </span>
                  <span className="person-card__email">{item.email}</span>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>

              <div className="card__footer">
                <p className="card__roles">
                  Created by {item.createdBy} · {timeAgo(item.createdAt)}
                </p>
                <div className="person-card__end">
                  {item.status === 'pending' ? (
                    <DecisionButtons
                      name={item.name}
                      onDecide={(action) => ask(item, action)}
                    />
                  ) : (
                    <StatusPill status={item.status} />
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {USE_MOCK_AUTH && (
        <p className="approvals__demo">
          Demo mode: approved accounts sign in with the password{' '}
          <code>{MOCK_TEMP_PASSWORD}</code> and are asked to change it.
        </p>
      )}

      {details && (
        <AccountDetailsModal
          account={details}
          initials={initials(details.name)}
          onClose={() => setDetails(null)}
          onDecide={(action) => ask(details, action)}
        />
      )}

      {pending && (
        <ConfirmModal
          title={
            pending.action === 'approve'
              ? 'Approve this account?'
              : 'Reject this account?'
          }
          text={
            pending.action === 'approve'
              ? 'Pick the systems this person can open, and whether they are the system admin.'
              : 'This person will not be able to sign in.'
          }
          confirmLabel={
            pending.action === 'reject'
              ? 'Reject'
              : grantCount === 0
                ? 'Approve'
                : `Approve with ${grantCount} ${grantCount === 1 ? 'system' : 'systems'}`
          }
          confirmDisabled={pending.action === 'approve' && grantCount === 0}
          className={pending.action === 'approve' ? 'modal--wide' : undefined}
          tone={pending.action === 'approve' ? 'primary' : 'danger'}
          icon={pending.action === 'approve' ? <Check /> : <X />}
          busy={busy}
          error={actionError}
          onConfirm={() => decide(pending.item.id, pending.action)}
          onCancel={() => setPending(null)}
        >
          <div className="modal__account">
            <span className="modal__account-avatar" aria-hidden="true">
              {initials(pending.item.name)}
            </span>
            <div className="modal__account-info">
              <p className="modal__account-name">{pending.item.name}</p>
              <p className="modal__account-meta">{pending.item.email}</p>
              <p className="modal__account-meta">
                Created by {pending.item.createdBy}
              </p>
            </div>
            <RoleBadge role={pending.item.role} />
          </div>
          {pending.action === 'approve' && (
            <SystemAccessPicker
              value={access}
              disabled={busy}
              onChange={setAccess}
            />
          )}
        </ConfirmModal>
      )}
    </div>
  )
}
