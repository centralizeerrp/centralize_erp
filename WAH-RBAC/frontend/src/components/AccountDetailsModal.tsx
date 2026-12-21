import { useId } from 'react'
import { BookOpen, CalendarDays, Heart, Mail, User, X } from 'lucide-react'
import type { AccountRequest, Decision } from '../api/accountsApi'
import { systemInfo } from '../rbac/systems'
import { ageFrom } from '../utils/age'
import { ArcMotif } from './ArcMotif'
import { DecisionButtons } from './DecisionButtons'
import { Modal } from './Modal'
import { RoleBadge } from './RoleBadge'
import { StatusPill } from './StatusPill'

interface AccountDetailsModalProps {
  account: AccountRequest
  initials: string
  onClose: () => void
  onDecide: (action: Decision) => void
}

function longDate(date: Date): string {
  return date.toLocaleDateString('en', { dateStyle: 'long' })
}

/** Details of one account request. */
export function AccountDetailsModal({
  account,
  initials,
  onClose,
  onDecide,
}: AccountDetailsModalProps) {
  const titleId = useId()
  const { birthDate } = account

  const rows = [
    { label: 'Email', value: account.email, Icon: Mail },
    {
      label: 'Birthdate',
      value: birthDate && longDate(new Date(`${birthDate}T00:00:00`)),
      Icon: CalendarDays,
    },
    { label: 'Age', value: birthDate && ageFrom(birthDate), Icon: User },
    { label: 'Marital status', value: account.maritalStatus, Icon: Heart },
    { label: 'Religion', value: account.religion, Icon: BookOpen },
  ]

  return (
    <Modal titleId={titleId} className="profile" onClose={onClose}>
      <div className="profile__side">
        <ArcMotif className="profile__arcs" />
        <span className="profile__avatar" aria-hidden="true">
          {initials}
        </span>
        <p className="profile__label">Full name</p>
        <h2 id={titleId} className="profile__name">
          {account.name}
        </h2>
        <div className="profile__badges">
          <RoleBadge role={account.role} />
          <StatusPill status={account.status} />
        </div>
        <dl className="profile__created">
          <div>
            <dt>Created by</dt>
            <dd>{account.createdBy}</dd>
          </div>
          <div>
            <dt>Date created</dt>
            <dd>{longDate(new Date(account.createdAt))}</dd>
          </div>
        </dl>
      </div>

      <div className="profile__main">
        <h3 className="profile__heading">Personal details</h3>
        <dl className="profile__list">
          {rows.map(({ label, value, Icon }) => (
            <div key={label} className="profile__row">
              <span className="profile__icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div>
                <dt>{label}</dt>
                <dd className={value ? undefined : 'is-empty'}>
                  {value || 'Not provided'}
                </dd>
              </div>
            </div>
          ))}
        </dl>
        {account.access && account.access.length > 0 && (
          <>
            <h3 className="profile__heading profile__heading--access">
              System access
            </h3>
            <ul className="profile__access">
              {account.access.map((grant) => (
                <li key={grant.system}>
                  <span>{systemInfo(grant.system).name}</span>
                  <span className={`level-pill level-pill--${grant.level}`}>
                    {grant.level === 'admin' ? 'Admin' : 'User'}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        {account.status === 'pending' && (
          <DecisionButtons name={account.name} onDecide={onDecide} />
        )}
      </div>

      <button
        type="button"
        className="profile__close"
        aria-label="Close"
        onClick={onClose}
      >
        <X size={20} aria-hidden="true" />
      </button>
    </Modal>
  )
}
