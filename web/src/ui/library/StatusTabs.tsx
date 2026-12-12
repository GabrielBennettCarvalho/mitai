import type { LibraryItem, Status } from '@mitai/domain'
import { STATUS_LABELS, STATUSES } from '../labels.ts'
import styles from './StatusTabs.module.css'

interface Props {
  items: LibraryItem[]
  /** Null is everything. */
  selected: Status | null
  onSelect: (status: Status | null) => void
}

export function StatusTabs({ items, selected, onSelect }: Props) {
  const tabs = [
    { status: null, label: 'All', count: items.length },
    ...STATUSES.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      count: items.filter((item) => item.entry.status === status).length,
    })),
  ]
  return (
    <div role="group" aria-label="Status" className={styles.tabs}>
      {tabs.map(({ status, label, count }) => (
        <button
          key={label}
          type="button"
          aria-pressed={selected === status}
          onClick={() => onSelect(status)}
        >
          {label} <span>{count}</span>
        </button>
      ))}
    </div>
  )
}
