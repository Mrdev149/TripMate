import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { AdminRoute, ProtectedRoute, PublicOnlyRoute } from './auth/RouteGuards'
import { AppLayout } from './components/AppLayout'
import { SessionExpiryRedirect } from './components/SessionExpiryRedirect'
import { AboutPage } from './features/home/AboutPage'
import { ContactPage } from './features/home/ContactPage'
import { HomePage } from './features/home/HomePage'
import { InvitationPage } from './features/invitations/InvitationPage'
import { TripsPage } from './features/trips/TripsPage'
import { TripWorkspace } from './features/trips/TripWorkspace'
import { AccountSettingsPage } from './features/users/AccountSettingsPage'
import { NotificationsPage } from './features/notifications/NotificationsPage'
import { AdminUsersPage } from './features/admin/AdminUsersPage'
import { AdminUserDetailPage } from './features/admin/AdminUserDetailPage'
import { Toaster } from 'sonner'
import { AppThemeProvider } from './theme/AppThemeProvider'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 20_000, retry: 1, refetchOnWindowFocus: false },
    mutations: { retry: 0 },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <AppThemeProvider>
            <SessionExpiryRedirect />
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <HomePage initialAuthMode="login" />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <HomePage initialAuthMode="signup" />
                  </PublicOnlyRoute>
                }
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/invitations/accept" element={<InvitationPage />} />
              <Route path="/" element={<HomePage />} />
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/trips" element={<TripsPage />} />
                <Route path="/trips/:tripId" element={<TripWorkspace />} />
                <Route path="/settings" element={<AccountSettingsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route
                  path="/admin/users"
                  element={
                    <AdminRoute>
                      <AdminUsersPage />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/users/:id"
                  element={
                    <AdminRoute>
                      <AdminUserDetailPage />
                    </AdminRoute>
                  }
                />
              </Route>
              <Route path="*" element={<Navigate to="/trips" replace />} />
            </Routes>
            <Toaster position="top-right" richColors closeButton />
          </AppThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
