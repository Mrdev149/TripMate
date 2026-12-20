import type { ReactNode } from 'react'
import { fixedHeroTextStyle } from '../features/home/heroTheme'

export function AppThemeProvider({ children }: { children: ReactNode }) {
  return (
    <div className="app-theme-root" style={fixedHeroTextStyle}>
      <div className="app-theme-content">{children}</div>
    </div>
  )
}
