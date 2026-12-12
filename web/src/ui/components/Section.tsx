import { useId } from 'react'
import type { ReactNode } from 'react'
import styles from './Section.module.css'

/** A titled group of controls inside a dialog. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section role="group" aria-labelledby={id} className={styles.section}>
      <h3 id={id}>{title}</h3>
      {children}
    </section>
  )
}
