import type { ComponentProps } from 'react'
import styles from './Button.module.css'

interface Props extends ComponentProps<'button'> {
  /** Yellow is for the main action, and danger is for losing something. */
  look?: 'action' | 'quiet' | 'danger'
}

export function Button({ look = 'quiet', type = 'button', ...props }: Props) {
  return <button type={type} className={styles[look]} {...props} />
}
