export type Theme = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'mitai.theme'

export function savedTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

export function saveTheme(theme: Theme): void {
  if (theme === 'system') localStorage.removeItem(STORAGE_KEY)
  else localStorage.setItem(STORAGE_KEY, theme)
  applySavedTheme()
}

/** tokens.css reads data-theme. Without it, the colours follow the system. */
export function applySavedTheme(): void {
  const theme = savedTheme()
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}
