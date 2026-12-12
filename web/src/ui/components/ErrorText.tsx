import styles from './ErrorText.module.css'

/** What went wrong, next to where it happened. Screen readers hear it as soon as it appears. */
export function ErrorText({ message }: { message: string | null }) {
  if (message === null) return null
  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  )
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.'
}
