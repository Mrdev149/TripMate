import { createContext, type Dispatch, type SetStateAction } from 'react'

export interface AppThemeContextValue {
  activeThemeIndex: number
  setActiveThemeIndex: Dispatch<SetStateAction<number>>
}

export const AppThemeContext = createContext<AppThemeContextValue | null>(null)