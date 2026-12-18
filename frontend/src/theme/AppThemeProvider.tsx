import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { AppThemeContext } from './AppThemeContext'
import { heroThemeNames, heroThemeStyles } from '../features/home/heroTheme'
import { AppThemeArtwork } from './AppThemeArtwork'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [activeThemeIndex, setActiveThemeIndex] = useState(() => (pathname === '/' ? 3 : 0))
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const activeThemeStyle = heroThemeStyles[activeThemeIndex] ?? heroThemeStyles[0]
  const contextValue = useMemo(
    () => ({ activeThemeIndex, setActiveThemeIndex }),
    [activeThemeIndex],
  )

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    mediaQuery.addEventListener?.('change', updatePreference)

    return () => mediaQuery.removeEventListener?.('change', updatePreference)
  }, [])

  useEffect(() => {
    if (pathname === '/' || pathname === '/login' || pathname === '/register' || reducedMotion) return

    const intervalId = window.setInterval(() => {
      setActiveThemeIndex((index) => (index + 1) % heroThemeNames.length)
    }, 3000)

    return () => window.clearInterval(intervalId)
  }, [pathname, reducedMotion])

  return (
    <AppThemeContext.Provider value={contextValue}>
      <div
        className="app-theme-root"
        data-app-theme={heroThemeNames[activeThemeIndex]}
        style={activeThemeStyle}
      >
        {pathname !== '/' && <AppThemeArtwork themeIndex={activeThemeIndex} />}
        <div className="app-theme-content">{children}</div>
      </div>
    </AppThemeContext.Provider>
  )
}