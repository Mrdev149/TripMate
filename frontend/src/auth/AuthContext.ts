import { createContext } from 'react'
import type { UserProfile } from '../types/api'

export interface AuthContextValue {
  user: UserProfile | null
  loading: boolean
  login: (email: string, password: string) => Promise<UserProfile>
  register: (fullName: string, email: string, password: string) => Promise<UserProfile>
  logout: () => void
  refreshUser: () => Promise<UserProfile>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
