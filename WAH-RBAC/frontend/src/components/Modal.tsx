import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface ModalProps {
  titleId: string
  textId?: string
  /** While true, Escape and backdrop clicks do nothing. */
  locked?: boolean
  className?: string
  onClose: () => void
  children: ReactNode
}

/** Modal window. Render it only while it should be open. */
export function Modal({
  titleId,
  textId,
  locked = false,
  className,
  onClose,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const close = () => {
    if (!locked) onClose()
  }

  return (
    <dialog
      ref={ref}
      className={className ? `modal ${className}` : 'modal'}
      aria-labelledby={titleId}
      aria-describedby={textId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          close()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        /* the body fills the dialog, so this is a click on the backdrop */
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="modal__body">{children}</div>
    </dialog>
  )
}
