import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import styles from './Dialog.module.css'

interface Props {
  label: string
  onClose: () => void
  children: ReactNode
}

/**
 * A panel over the page: in the middle on a computer, filling all but the top on a phone. The browser's
 * own <dialog> keeps the keyboard inside it, closes on Escape and gives focus back afterwards.
 */
export function Dialog({ label, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  // A layout effect, because focus can only be given back while the dialog is on the page.
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    // The browser picks the first field, which on a phone would open the keyboard.
    element?.focus()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      tabIndex={-1}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // The content covers the whole dialog, so a click on the dialog itself is outside it.
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className={styles.content}>{children}</div>
    </dialog>
  )
}
