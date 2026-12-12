import { toLocalDate } from '@mitai/domain'
import { DateField } from '../components/DateField.tsx'
import { ErrorText } from '../components/ErrorText.tsx'
import { Section } from '../components/Section.tsx'
import styles from './DatesEditor.module.css'
import type { EditorProps } from './useEntryChange.ts'

/** Always optional. Nothing asks for a date, and an empty one is fine. */
export function DatesEditor({ item, onSave, error }: EditorProps) {
  const { status, startedAt, finishedAt } = item.entry
  const today = toLocalDate(new Date())

  return (
    <Section title="Dates">
      <div className={styles.fields}>
        <DateField
          label="Started"
          value={startedAt}
          today={today}
          onCommit={(date) => onSave({ startedAt: date, finishedAt })}
        />
        {status === 'completed' && (
          <DateField
            label="Finished"
            value={finishedAt}
            today={today}
            onCommit={(date) => onSave({ startedAt, finishedAt: date })}
          />
        )}
      </div>
      <ErrorText message={error} />
    </Section>
  )
}
