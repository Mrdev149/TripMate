import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth'
import { getToken, removeToken, setToken } from './tokenStorage'
import { AuthContext } from './AuthContext'
import type { UserProfile } from '../types/api'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  const refreshUser = useCallback(async () => {
    const profile = await authApi.currentUser()
    setUser(profile)
    return profile
  }, [])

  useEffect(() => {
    let active = true
    if (!getToken()) {
      setLoading(false)
      return () => {
        active = false
      }
    }
    authApi
      .currentUser()
      .then((profile) => {
        if (active) setUser(profile)
      })
      .catch(() => {
        if (active) {
          removeToken()
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      setUser(null)
      setLoading(false)
    }
    window.addEventListener('tripmate:session-expired', handleExpired)
    return () => window.removeEventListener('tripmate:session-expired', handleExpired)
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await authApi.login(email, password)
      setToken(response.accessToken)
      return refreshUser()
    },
    [refreshUser],
  )

  const register = useCallback(
    (fullName: string, email: string, password: string) =>
      authApi.register(fullName, email, password),
    [],
  )

  const logout = useCallback(() => {
    removeToken()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
