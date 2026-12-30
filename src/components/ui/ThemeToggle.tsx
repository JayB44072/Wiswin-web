import { useTheme } from '../../theme/useTheme'

/** Une seule icône qui se transforme : le soleil devient lune. */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      className={`wn-theme ${isDark ? 'wn-theme--moon' : 'wn-theme--sun'}`}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
      aria-pressed={!isDark}
      aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <mask id="wn-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="wn-theme__bite" cx="17" cy="7" r="7" fill="#000" />
        </mask>
        <circle className="wn-theme__core" cx="12" cy="12" r="9" fill="currentColor" mask="url(#wn-moon)" />
        <path className="wn-theme__rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
          d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  )
}