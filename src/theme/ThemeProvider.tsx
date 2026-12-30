import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ThemeContext, type Theme } from './context'

const STORAGE_KEY = 'wiswin-theme'

// Le script d’index.html a déjà posé data-theme : on le relit pour rester synchronisé.
const initialTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* stockage indisponible : on ignore */
    }
  }, [theme])

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const root = document.documentElement
    const next: Theme = root.dataset.theme === 'light' ? 'dark' : 'light'
    const apply = () => {
      root.dataset.theme = next
      flushSync(() => setTheme(next))
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Navigateur sans View Transitions : changement en fondu (transitions CSS)
    if (!origin || reduce || !document.startViewTransition) return apply()

    const { x, y } = origin
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.classList.add('theme-switching')
    const transition = document.startViewTransition(apply)
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
      .catch(() => {})
    transition.finished.finally(() => root.classList.remove('theme-switching'))
  }, [])
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}