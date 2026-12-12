import { useState } from 'react'
import { Select } from '../components/Select.tsx'
import { savedTheme, saveTheme } from './theme.ts'
import type { Theme } from './theme.ts'

const OPTIONS: { value: Theme; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export function ThemeSelect() {
  const [theme, setTheme] = useState(savedTheme)
  return (
    <Select
      label="Theme"
      value={theme}
      options={OPTIONS}
      onChange={(next) => {
        saveTheme(next)
        setTheme(next)
      }}
    />
  )
}
