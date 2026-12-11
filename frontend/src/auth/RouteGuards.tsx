import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'
import { getToken } from './tokenStorage'
import { Spinner } from '../components/ui'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner label="Checking your session" />
  if (!getToken() || !user) {
    return (
      <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
    )
  }
  return children
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner label="Checking your session" />
  if (user && getToken()) return <Navigate to="/trips" replace />
  return children
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (user?.role !== 'ADMIN') return <Navigate to="/trips" replace />
  return children
}
