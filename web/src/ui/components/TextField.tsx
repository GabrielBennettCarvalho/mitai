import { useRef } from 'react'
import type { ComponentProps, ReactNode, RefObject } from 'react'
import styles from './TextField.module.css'

interface Props extends Omit<ComponentProps<'input'>, 'onChange' | 'ref'> {
  /** For screen readers. Sighted users get the placeholder and the icon. */
  label: string
  value: string
  onChange: (value: string) => void
  icon?: ReactNode
  /** Shown at the end while the field is empty. */
  hint?: ReactNode
  inputRef?: RefObject<HTMLInputElement | null>
}

/** A search-style field with a button to clear it. */
export function TextField({ label, value, onChange, icon, hint, inputRef, ...props }: Props) {
  const ownRef = useRef<HTMLInputElement>(null)
  const input = inputRef ?? ownRef

  function clear() {
    onChange('')
    // The button is about to disappear, so move on to the field. On a phone this also
    // keeps the keyboard open.
    input.current?.focus()
  }

  return (
    <div className={styles.field}>
      {icon}
      <input
        ref={input}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        spellCheck={false}
        {...props}
      />
      {value === '' ? (
        hint
      ) : (
        <button type="button" onClick={clear}>
          Clear
        </button>
      )}
    </div>
  )
}
