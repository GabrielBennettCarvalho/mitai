import { useId, useState } from 'react'
import { isLocalDate } from '@mitai/domain'
import type { LocalDate } from '@mitai/domain'
import styles from './DateField.module.css'

interface Props {
  label: string
  value: LocalDate | null
  today: LocalDate
  onCommit: (value: LocalDate | null) => void
}

/** An optional date. Empty offers Today, and a filled one can be cleared. */
export function DateField({ label, value, today, onCommit }: Props) {
  const id = useId()
  // What's in the field while it's being edited, or null when nobody is editing.
  const [draft, setDraft] = useState<string | null>(null)

  function edit(next: string) {
    setDraft(next)
    // While typing 2024, the browser already reports the years 2, 20 and 202.
    if (isLocalDate(next) && next >= '1900' && next !== value) onCommit(next)
  }

  function finishEditing() {
    if (draft === '' && value !== null) onCommit(null)
    setDraft(null)
  }

  function set(next: LocalDate | null) {
    setDraft(null)
    onCommit(next)
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.control}>
        <input
          id={id}
          type="date"
          max={today}
          value={draft ?? value ?? ''}
          onChange={(event) => edit(event.target.value)}
          onBlur={finishEditing}
        />
        {/* One button that changes, so keyboard focus stays where it was. */}
        <button
          type="button"
          aria-label={value === null ? `${label} today` : `Clear ${label.toLowerCase()} date`}
          onClick={() => set(value === null ? today : null)}
        >
          {value === null ? 'Today' : 'Clear'}
        </button>
      </div>
    </div>
  )
}
