/* Main entry point for the application - renders the root React component */
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './main.css'
import { applyDailyPalette } from './lib/dailyPalette'

// Paleta de cor do dia da semana, aplicada antes da primeira renderização.
applyDailyPalette()

// @skip-protected: Do not remove. Required for React rendering.
createRoot(document.getElementById('root')!).render(<App />)
