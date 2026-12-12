import { useContext } from 'react'
import { AppThemeContext } from './AppThemeContext'

export function useAppTheme() {
  const theme = useContext(AppThemeContext)
  if (!theme) throw new Error('useAppTheme must be used within AppThemeProvider')
  return theme
}