import { useId } from 'react'
import type { ReactNode } from 'react'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmModalProps {
  title: string
  text: string
  confirmLabel: string
  tone: 'primary' | 'danger'
  icon: ReactNode
  busy: boolean
  error: string
  onConfirm: () => void
  onCancel: () => void
  /** Keeps the confirm button off until the form is ready. */
  confirmDisabled?: boolean
  className?: string
  children?: ReactNode
}

/** Asks for confirmation. Render it only while it should be open. */
export function ConfirmModal({
  title,
  text,
  confirmLabel,
  tone,
  icon,
  busy,
  error,
  onConfirm,
  onCancel,
  confirmDisabled = false,
  className,
  children,
}: ConfirmModalProps) {
  const titleId = useId()
  const textId = useId()

  return (
    <Modal
      titleId={titleId}
      textId={textId}
      locked={busy}
      className={className}
      onClose={onCancel}
    >
      <span className={`modal__icon modal__icon--${tone}`} aria-hidden="true">
        {icon}
      </span>
      <h2 id={titleId} className="modal__title">
        {title}
      </h2>
      <p id={textId} className="modal__text">
        {text}
      </p>

      {children}

      <div className="modal__error" role="alert">
        {error && (
          <>
            <CircleAlert size={16} aria-hidden="true" />
            <span>{error}</span>
          </>
        )}
      </div>

      <div className="modal__actions">
        <button
          type="button"
          className="btn btn--ghost"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className={`btn btn--${tone}`}
          disabled={busy || confirmDisabled}
          onClick={onConfirm}
        >
          {busy && (
            <LoaderCircle className="spin" size={16} aria-hidden="true" />
          )}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
