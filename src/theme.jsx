import { createContext, useCallback, useContext, useEffect, useState } from 'react'

// Theme: follows the device setting until the visitor picks one.
// Picking the same theme as the device clears the saved choice, so it follows the device again.
const KEY = 'theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')
const stored = () => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}
const apply = (t) => {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0e0d11' : '#ffffff')
}

const ThemeContext = createContext({ theme: 'light', toggle: () => {}, followsDevice: true })

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || stored() || (media().matches ? 'dark' : 'light'))
  const [followsDevice, setFollows] = useState(() => !stored())

  useEffect(() => apply(theme), [theme])

  // Keep following the device while no choice is saved.
  useEffect(() => {
    const mq = media()
    const on = (e) => { if (!stored()) setTheme(e.matches ? 'dark' : 'light') }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const toggle = useCallback((e) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try {
      if (next === (media().matches ? 'dark' : 'light')) localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, next)
    } catch { /* storage blocked: still switch for this visit */ }
    setFollows(!stored())

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce || !e) {
      apply(next)
      setTheme(next)
      return
    }
    // Circular reveal that grows from the toggle button.
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const root = document.documentElement.style
    root.setProperty('--vt-x', `${x}px`)
    root.setProperty('--vt-y', `${y}px`)
    root.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
    document.startViewTransition(() => {
      apply(next)
      setTheme(next)
    })
  }, [theme])

  return <ThemeContext.Provider value={{ theme, toggle, followsDevice }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)

// Brand mark that matches the theme.
export function Mark(props) {
  const { theme } = useTheme()
  return <img src={theme === 'dark' ? '/mark-light.png' : '/mark-purple.png'} alt="" {...props} />
}

export function ThemeToggle() {
  const { theme, toggle, followsDevice } = useTheme()
  const dark = theme === 'dark'
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`
  return (
    <button
      className={`theme-toggle${dark ? ' is-dark' : ''}`}
      onClick={toggle}
      aria-label={label}
      title={`${label}${followsDevice ? ' (currently following your device)' : ''}`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="moon-cut">
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-toggle__cut" cx="24" cy="4" r="7" fill="#000" />
        </mask>
        <circle className="theme-toggle__core" cx="12" cy="12" r="5" mask="url(#moon-cut)" fill="currentColor" />
        <g className="theme-toggle__rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    </button>
  )
}
