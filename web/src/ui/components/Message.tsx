import type { ReactNode } from 'react'
import styles from './Message.module.css'

interface Props {
  title: string
  children?: ReactNode
  /** What to do about it, usually a button. */
  action?: ReactNode
  /** Errors are read out by screen readers as soon as they appear. */
  isError?: boolean
}

/** Fills a space that has nothing to show: empty, no matches, or something failed. */
export function Message({ title, children, action, isError = false }: Props) {
  return (
    <div className={styles.message} role={isError ? 'alert' : undefined}>
      <p className={styles.title}>{title}</p>
      {children && <p className={styles.body}>{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
