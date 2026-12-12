import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App.tsx'
import { applySavedTheme } from './ui/theme/theme.ts'
import '@fontsource-variable/m-plus-2'
import './ui/styles/tokens.css'
import './ui/styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('index.html is missing the #root element')

applySavedTheme()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
