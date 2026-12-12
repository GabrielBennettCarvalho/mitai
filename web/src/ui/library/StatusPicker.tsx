import { useId } from 'react'
import type { Status } from '@mitai/domain'
import { ErrorText } from '../components/ErrorText.tsx'
import { Section } from '../components/Section.tsx'
import { STATUS_LABELS, STATUSES } from '../labels.ts'
import styles from './StatusPicker.module.css'
import type { EditorProps } from './useEntryChange.ts'

/** Saves as soon as a status is chosen. */
export function StatusPicker({ item: { entry, title }, onSave, error }: EditorProps) {
  const reasonId = useId()

  // The rules refuse this too. Here it's so people can see why before they try.
  const isAllowed = (status: Status) => status !== 'completed' || title.ended

  return (
    <Section title="Status">
      <div className={styles.options}>
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={entry.status === status}
            aria-disabled={!isAllowed(status)}
            aria-describedby={isAllowed(status) ? undefined : reasonId}
            onClick={() => {
              if (isAllowed(status) && status !== entry.status) onSave({ status })
            }}
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>
      {!title.ended && (
        <p id={reasonId} className={styles.reason}>
          You can mark it as Completed once it has finished coming out.
        </p>
      )}
      <ErrorText message={error} />
    </Section>
  )
}
