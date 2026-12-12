import { useState } from 'react'
import styles from './NumberField.module.css'

interface Props {
  label: string
  value: number
  /** Called when the user is done typing, not on every digit. */
  onCommit: (value: number) => void
}

/** A whole number that can be typed over. Anything that isn't one goes back to what it was. */
export function NumberField({ label, value, onCommit }: Props) {
  // What's being typed, or null when nobody is typing.
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    const typed = draft?.trim() ?? ''
    setDraft(null)
    if (/^\d+$/.test(typed) && Number(typed) !== value) onCommit(Number(typed))
  }

  return (
    <input
      className={styles.field}
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      value={draft ?? value}
      onFocus={(event) => event.target.select()}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit()
      }}
    />
  )
}
